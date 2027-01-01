import { PurchaseStatus } from '@prisma/client';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { downloadableProduct } from '@/lib/payment-products';
import { createDownloadToken } from '@/lib/download-token';
import { getAppOrigin } from '@/lib/app-url';
import {
  fetchRazorpayPaymentLink,
  isPaymentLinkCheckoutConfigured,
  verifyPaymentLinkCallbackSignature,
} from '@/lib/razorpay';

function callbackRedirect(origin: string, status: string) {
  const url = new URL('/checkout/success', origin);
  url.searchParams.set('status', status);
  return NextResponse.redirect(url, 303);
}

export async function GET(request: Request) {
  let origin: string;
  try {
    origin = getAppOrigin();
  } catch (error) {
    console.error('Payment callback has no valid application origin.', error);
    return NextResponse.json({ error: 'Payment confirmation is not configured.' }, { status: 503 });
  }

  if (!isPaymentLinkCheckoutConfigured()) {
    return callbackRedirect(origin, 'setup');
  }

  const params = new URL(request.url).searchParams;
  const paymentId = params.get('razorpay_payment_id') ?? '';
  const paymentLinkId = params.get('razorpay_payment_link_id') ?? '';
  const referenceId = params.get('razorpay_payment_link_reference_id') ?? '';
  const status = params.get('razorpay_payment_link_status') ?? '';
  const signature = params.get('razorpay_signature') ?? '';
  if (!paymentId || !paymentLinkId || !referenceId || !status || !signature) {
    return callbackRedirect(origin, 'unverified');
  }

  try {
    if (!verifyPaymentLinkCallbackSignature(paymentLinkId, referenceId, status, paymentId, signature)) {
      return callbackRedirect(origin, 'unverified');
    }

    const purchase = await prisma.purchase.findUnique({ where: { referenceId } });
    if (
      !purchase
      || purchase.productSlug !== downloadableProduct.slug
      || purchase.paymentLinkId !== paymentLinkId
      || purchase.amountPaise !== downloadableProduct.amountPaise
      || status !== 'paid'
      || (purchase.paymentId && purchase.paymentId !== paymentId)
    ) {
      return callbackRedirect(origin, 'unverified');
    }

    const paymentLink = await fetchRazorpayPaymentLink(paymentLinkId);
    if (
      paymentLink.id !== paymentLinkId
      || paymentLink.reference_id !== referenceId
      || paymentLink.status !== 'paid'
      || paymentLink.amount !== purchase.amountPaise
      || paymentLink.amount_paid !== purchase.amountPaise
    ) {
      return callbackRedirect(origin, 'pending');
    }

    await prisma.purchase.update({
      where: { id: purchase.id },
      data: {
        status: PurchaseStatus.PAID,
        paymentId,
        paidAt: purchase.paidAt ?? new Date(),
      },
    });

    const token = createDownloadToken(purchase.id);
    const successUrl = new URL('/checkout/success', origin);
    successUrl.searchParams.set('token', token);
    return NextResponse.redirect(successUrl, 303);
  } catch (error) {
    console.error('Could not verify Razorpay payment callback.', error);
    return callbackRedirect(origin, 'pending');
  }
}
