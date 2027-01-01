import { Prisma, PurchaseStatus } from '@prisma/client';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { downloadableProduct } from '@/lib/payment-products';
import { isRazorpayWebhookConfigured, verifyWebhookSignature } from '@/lib/razorpay';

const paymentLinkEventSchema = z.object({
  event: z.string(),
  payload: z.object({
    payment_link: z.object({
      entity: z.object({
        id: z.string().min(1),
        reference_id: z.string().min(1),
        amount: z.number().int().positive(),
        amount_paid: z.number().int().nonnegative(),
        status: z.string(),
      }),
    }),
    payment: z.object({
      entity: z.object({ id: z.string().min(1) }),
    }),
  }),
});

export async function POST(request: Request) {
  if (!isRazorpayWebhookConfigured()) {
    return NextResponse.json({ error: 'Razorpay webhook verification is not configured.' }, { status: 503 });
  }

  const signature = request.headers.get('x-razorpay-signature');
  const eventId = request.headers.get('x-razorpay-event-id');
  if (!signature || !eventId) {
    return NextResponse.json({ error: 'Required Razorpay webhook headers are missing.' }, { status: 400 });
  }

  const rawBody = await request.text();
  try {
    if (!verifyWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: 'Razorpay webhook signature is invalid.' }, { status: 400 });
    }
  } catch (error) {
    console.error('Could not verify Razorpay webhook signature.', error);
    return NextResponse.json({ error: 'Razorpay webhook verification failed.' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Webhook body is not valid JSON.' }, { status: 400 });
  }
  if (typeof body === 'object' && body !== null && 'event' in body && body.event !== 'payment_link.paid') {
    return NextResponse.json({ received: true });
  }

  const parsed = paymentLinkEventSchema.safeParse(body);
  if (!parsed.success || parsed.data.event !== 'payment_link.paid') {
    return NextResponse.json({ error: 'Unsupported or malformed Razorpay event.' }, { status: 400 });
  }

  const { entity: link } = parsed.data.payload.payment_link;
  const paymentId = parsed.data.payload.payment.entity.id;
  if (
    link.status !== 'paid'
    || link.amount !== downloadableProduct.amountPaise
    || link.amount_paid !== downloadableProduct.amountPaise
  ) {
    return NextResponse.json({ error: 'Payment Link amount or status did not match the package.' }, { status: 422 });
  }

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const duplicate = await transaction.processedWebhook.findUnique({ where: { eventId } });
      if (duplicate) return 'duplicate';

      const purchase = await transaction.purchase.findUnique({ where: { referenceId: link.reference_id } });
      if (
        !purchase
        || purchase.productSlug !== downloadableProduct.slug
        || purchase.paymentLinkId !== link.id
        || purchase.amountPaise !== link.amount
        || (purchase.paymentId && purchase.paymentId !== paymentId)
      ) {
        return 'mismatch';
      }

      await transaction.purchase.update({
        where: { id: purchase.id },
        data: {
          status: PurchaseStatus.PAID,
          paymentId,
          paidAt: purchase.paidAt ?? new Date(),
        },
      });
      await transaction.processedWebhook.create({
        data: { eventId, eventType: parsed.data.event },
      });
      return 'processed';
    });

    if (result === 'mismatch') {
      return NextResponse.json({ error: 'Payment Link does not match a pending package purchase.' }, { status: 422 });
    }
    return NextResponse.json({ received: true, duplicate: result === 'duplicate' });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ received: true, duplicate: true });
    }
    console.error('Could not process Razorpay Payment Link webhook.', error);
    return NextResponse.json({ error: 'Payment confirmation could not be saved.' }, { status: 503 });
  }
}
