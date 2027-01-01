import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import { adminFeatureUnavailable, authenticationUnavailable, legacyPaymentVerificationUnavailable } from '../lib/feature-unavailable';
import { hasSameOrigin } from '../lib/admin-session';
import { createDownloadToken, readDownloadToken } from '../lib/download-token';
import { verifyPaymentLinkCallbackSignature, verifyWebhookSignature } from '../lib/razorpay';

test('same-origin validation accepts the public origin forwarded by a reverse proxy', () => {
  const request = new Request('http://internal:3000/api/admin/login', {
    headers: {
      origin: 'https://store.example.com',
      host: 'internal:3000',
      'x-forwarded-host': 'store.example.com',
      'x-forwarded-proto': 'https',
    },
  });

  assert.equal(hasSameOrigin(request), true);
});

test('same-origin validation rejects missing and mismatched origins', () => {
  const missingOrigin = new Request('http://localhost:3000/api/admin/login');
  const mismatchedOrigin = new Request('http://localhost:3000/api/admin/login', {
    headers: { origin: 'https://attacker.example' },
  });

  assert.equal(hasSameOrigin(missingOrigin), false);
  assert.equal(hasSameOrigin(mismatchedOrigin), false);
});

test('unimplemented admin features return an explicit unavailable response', async () => {
  const response = adminFeatureUnavailable();

  assert.equal(response.status, 501);
  assert.match((await response.json()).error, /not available yet/);
});

test('authentication returns an explicit unavailable response', async () => {
  const response = authenticationUnavailable();

  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /no identity provider is configured/);
});

test('legacy payment verification endpoint is explicitly retired', async () => {
  const response = legacyPaymentVerificationUnavailable();

  assert.equal(response.status, 410);
  assert.match((await response.json()).error, /signed Razorpay Payment Link callback/);
});

test('verifies webhook signatures against the raw payload', () => {
  const previousSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const payload = '{"event":"payment.captured"}';
  const secret = 'test-webhook-secret';
  process.env.RAZORPAY_WEBHOOK_SECRET = secret;
  const signature = createHmac('sha256', secret).update(payload).digest('hex');

  try {
    assert.equal(verifyWebhookSignature(payload, signature), true);
    assert.equal(verifyWebhookSignature(`${payload} `, signature), false);
    assert.equal(verifyWebhookSignature(payload, 'not-a-signature'), false);
  } finally {
    if (previousSecret === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET;
    else process.env.RAZORPAY_WEBHOOK_SECRET = previousSecret;
  }
});

test('verifies Razorpay Payment Link callback signatures', () => {
  const previousKeyId = process.env.RAZORPAY_KEY_ID;
  const previousKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const keySecret = 'test-payment-secret';
  const message = 'plink_test|purchase_reference|paid|pay_test';
  process.env.RAZORPAY_KEY_ID = 'test-key';
  process.env.RAZORPAY_KEY_SECRET = keySecret;
  const signature = createHmac('sha256', keySecret).update(message).digest('hex');

  try {
    assert.equal(verifyPaymentLinkCallbackSignature('plink_test', 'purchase_reference', 'paid', 'pay_test', signature), true);
    assert.equal(verifyPaymentLinkCallbackSignature('plink_test', 'purchase_reference', 'failed', 'pay_test', signature), false);
  } finally {
    if (previousKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = previousKeyId;
    if (previousKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = previousKeySecret;
  }
});

test('download token is signed and expires', () => {
  const previousSecret = process.env.DOWNLOAD_TOKEN_SECRET;
  const now = 1_000_000;
  process.env.DOWNLOAD_TOKEN_SECRET = 'test-download-token-secret-long-enough';

  try {
    const token = createDownloadToken('purchase_123', now);
    assert.equal(readDownloadToken(token, now), 'purchase_123');
    assert.equal(readDownloadToken(`${token}tampered`, now), null);
    assert.equal(readDownloadToken(token, now + 8 * 24 * 60 * 60 * 1000), null);
  } finally {
    if (previousSecret === undefined) delete process.env.DOWNLOAD_TOKEN_SECRET;
    else process.env.DOWNLOAD_TOKEN_SECRET = previousSecret;
  }
});
