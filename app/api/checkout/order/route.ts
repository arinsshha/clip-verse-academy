import { Prisma, PurchaseStatus } from '@prisma/client';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { downloadableProduct } from '@/lib/payment-products';
import { createRazorpayPaymentLink, isPaymentLinkCheckoutConfigured } from '@/lib/razorpay';
import { hasSameOrigin } from '@/lib/admin-session';
import { getAppOrigin } from '@/lib/app-url';
import { isDownloadableProductReady } from '@/lib/package-availability';

const checkoutSchema = z.object({
  productSlug: z.literal(downloadableProduct.slug),
  checkoutKey: z.string().uuid(),
});

function isUniqueConstraintError(error: unknown): error is Prisma.PrismaClientKnownRequestError {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 });
  }
  if (!isPaymentLinkCheckoutConfigured()) {
    return NextResponse.json({ error: 'Checkout is not configured. Complete the server environment setup first.' }, { status: 503 });
  }
  try {
    if (!await isDownloadableProductReady()) {
      return NextResponse.json({ error: 'The package download is not ready yet. Please try again later.' }, { status: 503 });
    }
  } catch (error) {
    console.error('Could not verify package availability before checkout.', error);
    return NextResponse.json({ error: 'Package availability could not be verified. Please try again later.' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid product or checkout key.' }, { status: 400 });
  }

  let purchase = await prisma.purchase.findUnique({ where: { checkoutKey: parsed.data.checkoutKey } });
  if (purchase?.status === PurchaseStatus.PAID) {
    return NextResponse.json({ error: 'This checkout has already been paid.' }, { status: 409 });
  }

  if (!purchase) {
    try {
      purchase = await prisma.purchase.create({
        data: {
          checkoutKey: parsed.data.checkoutKey,
          referenceId: crypto.randomUUID(),
          productSlug: downloadableProduct.slug,
          amountPaise: downloadableProduct.amountPaise,
        },
      });
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        purchase = await prisma.purchase.findUnique({ where: { checkoutKey: parsed.data.checkoutKey } });
      } else {
        console.error('Could not create purchase record.', error);
        return NextResponse.json({ error: 'Checkout storage is unavailable. Please try again shortly.' }, { status: 503 });
      }
    }
  }

  if (!purchase) {
    return NextResponse.json({ error: 'Could not prepare this checkout. Please try again.' }, { status: 503 });
  }
  if (purchase.paymentLinkUrl) {
    return NextResponse.json({ paymentUrl: purchase.paymentLinkUrl });
  }

  let paymentLink: Awaited<ReturnType<typeof createRazorpayPaymentLink>>;
  try {
    paymentLink = await createRazorpayPaymentLink({
      amountPaise: downloadableProduct.amountPaise,
      referenceId: purchase.referenceId,
      description: downloadableProduct.name,
      callbackUrl: `${getAppOrigin()}/api/payments/callback`,
    });
  } catch (error) {
    console.error('Could not create Razorpay Payment Link.', error);
    return NextResponse.json({ error: 'Razorpay could not create a payment link. Please try again.' }, { status: 502 });
  }

  try {
    await prisma.purchase.update({
      where: { id: purchase.id },
      data: {
        paymentLinkId: paymentLink.id,
        paymentLinkUrl: paymentLink.short_url,
        status: PurchaseStatus.PENDING,
      },
    });
  } catch (error) {
    console.error('Could not save the Razorpay Payment Link.', error);
    return NextResponse.json({ error: 'The payment link could not be saved. Do not pay yet; please retry.' }, { status: 503 });
  }

  return NextResponse.json({ paymentUrl: paymentLink.short_url });
}
