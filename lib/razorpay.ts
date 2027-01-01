import { createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

const orderResponseSchema = z.object({
  id: z.string().min(1),
  amount: z.number().int().positive(),
  currency: z.string().length(3),
});

const paymentResponseSchema = z.object({
  id: z.string().min(1),
  order_id: z.string().min(1),
  amount: z.number().int().positive(),
  currency: z.string().length(3),
  status: z.string(),
});

const paymentLinkSchema = z.object({
  id: z.string().min(1),
  short_url: z.string().url(),
  amount: z.number().int().positive(),
  currency: z.string().length(3),
  reference_id: z.string().min(1),
  status: z.string(),
});

const fetchedPaymentLinkSchema = paymentLinkSchema.extend({
  amount_paid: z.number().int().nonnegative(),
});

const refundResponseSchema = z.object({
  id: z.string().min(1),
  payment_id: z.string().min(1),
  amount: z.number().int().positive(),
  status: z.enum(['pending', 'processed', 'failed']),
});

export class RazorpayRequestError extends Error {
  constructor(public readonly statusCode: number) {
    super(`Razorpay refund request was rejected (${statusCode}).`);
  }
}

function credentials() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error('Razorpay API credentials are not configured.');
  return { keyId, keySecret };
}

function authorization(keyId: string, keySecret: string) {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
}

export function getRazorpayKeyId() {
  return process.env.RAZORPAY_KEY_ID || null;
}

export function isRazorpayConfigured() {
  return Boolean(
    process.env.RAZORPAY_KEY_ID
      && process.env.RAZORPAY_KEY_SECRET
      && process.env.RAZORPAY_WEBHOOK_SECRET,
  );
}

export function isPaymentLinkCheckoutConfigured() {
  const appUrl = process.env.APP_URL;
  if (!process.env.DATABASE_URL || !process.env.DIRECT_URL || !process.env.DOWNLOAD_TOKEN_SECRET || Buffer.byteLength(process.env.DOWNLOAD_TOKEN_SECRET) < 32) {
    return false;
  }
  if (!isRazorpayConfigured() || !appUrl) return false;

  try {
    const url = new URL(appUrl);
    return url.protocol === 'https:' || (url.protocol === 'http:' && url.hostname === 'localhost');
  } catch {
    return false;
  }
}

export function isRazorpayWebhookConfigured() {
  return Boolean(process.env.RAZORPAY_WEBHOOK_SECRET);
}

export async function createRazorpayOrder(input: { amountPaise: number; receipt: string }) {
  const { keyId, keySecret } = credentials();
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: authorization(keyId, keySecret),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: 'INR',
      receipt: input.receipt,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Razorpay order creation failed (${response.status}).`);

  const parsed = orderResponseSchema.safeParse(await response.json());
  if (!parsed.success || parsed.data.amount !== input.amountPaise || parsed.data.currency !== 'INR') {
    throw new Error('Razorpay returned an invalid order response.');
  }
  return { ...parsed.data, keyId };
}

export async function createRazorpayPaymentLink(input: {
  amountPaise: number;
  referenceId: string;
  description: string;
  callbackUrl: string;
}) {
  const { keyId, keySecret } = credentials();
  const response = await fetch('https://api.razorpay.com/v1/payment_links', {
    method: 'POST',
    headers: {
      Authorization: authorization(keyId, keySecret),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: 'INR',
      accept_partial: false,
      reference_id: input.referenceId,
      description: input.description,
      callback_url: input.callbackUrl,
      callback_method: 'get',
      reminder_enable: false,
      notify: { sms: false, email: false },
      expire_by: Math.floor(Date.now() / 1000) + 60 * 60,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Razorpay payment-link creation failed (${response.status}).`);

  const parsed = paymentLinkSchema.safeParse(await response.json());
  if (
    !parsed.success
    || parsed.data.amount !== input.amountPaise
    || parsed.data.currency !== 'INR'
    || parsed.data.reference_id !== input.referenceId
  ) {
    throw new Error('Razorpay returned an invalid payment link.');
  }
  return parsed.data;
}

export async function fetchRazorpayPaymentLink(paymentLinkId: string) {
  const { keyId, keySecret } = credentials();
  const response = await fetch(`https://api.razorpay.com/v1/payment_links/${encodeURIComponent(paymentLinkId)}`, {
    headers: { Authorization: authorization(keyId, keySecret) },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Razorpay payment-link lookup failed (${response.status}).`);
  const parsed = fetchedPaymentLinkSchema.safeParse(await response.json());
  if (!parsed.success) throw new Error('Razorpay returned an invalid payment-link status.');
  return parsed.data;
}

export async function fetchRazorpayPayment(paymentId: string) {
  const { keyId, keySecret } = credentials();
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: authorization(keyId, keySecret) },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Razorpay payment lookup failed (${response.status}).`);
  const parsed = paymentResponseSchema.safeParse(await response.json());
  if (!parsed.success) throw new Error('Razorpay returned an invalid payment response.');
  return parsed.data;
}

export async function createRazorpayRefund(input: { paymentId: string; amountPaise: number; requestKey: string }) {
  const { keyId, keySecret } = credentials();
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(input.paymentId)}/refund`, {
    method: 'POST',
    headers: {
      Authorization: authorization(keyId, keySecret),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      notes: { refund_request_id: input.requestKey },
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new RazorpayRequestError(response.status);
  const parsed = refundResponseSchema.safeParse(await response.json());
  if (!parsed.success || parsed.data.payment_id !== input.paymentId || parsed.data.amount !== input.amountPaise) {
    throw new Error('Razorpay returned an invalid refund response.');
  }
  return parsed.data;
}

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const { keySecret } = credentials();
  return verifyHmac(`${orderId}|${paymentId}`, signature, keySecret);
}

export function verifyPaymentLinkCallbackSignature(
  paymentLinkId: string,
  referenceId: string,
  status: string,
  paymentId: string,
  signature: string,
) {
  const { keySecret } = credentials();
  return verifyHmac(`${paymentLinkId}|${referenceId}|${status}|${paymentId}`, signature, keySecret);
}

export function verifyWebhookSignature(payload: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) throw new Error('Razorpay webhook secret is not configured.');
  return verifyHmac(payload, signature, secret);
}

function verifyHmac(message: string, signature: string, secret: string) {
  if (!/^[a-f\d]{64}$/i.test(signature)) return false;
  const expected = createHmac('sha256', secret).update(message).digest();
  const received = Buffer.from(signature, 'hex');
  return received.length === expected.length && timingSafeEqual(received, expected);
}
