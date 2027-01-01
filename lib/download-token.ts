import { createHmac, timingSafeEqual } from 'node:crypto';

const DOWNLOAD_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

function getDownloadTokenSecret() {
  const secret = process.env.DOWNLOAD_TOKEN_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('DOWNLOAD_TOKEN_SECRET must contain at least 32 bytes.');
  }
  return secret;
}

export function createDownloadToken(purchaseId: string, now = Date.now()) {
  const expiresAt = Math.floor(now / 1000) + DOWNLOAD_TOKEN_TTL_SECONDS;
  const payload = Buffer.from(`${purchaseId}:${expiresAt}`).toString('base64url');
  const signature = createHmac('sha256', getDownloadTokenSecret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

export function readDownloadToken(token: string, now = Date.now()): string | null {
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return null;

  let expected: Buffer;
  try {
    expected = createHmac('sha256', getDownloadTokenSecret()).update(payload).digest();
  } catch {
    return null;
  }
  const received = Buffer.from(signature, 'base64url');
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;

  const decoded = Buffer.from(payload, 'base64url').toString('utf8');
  const separator = decoded.lastIndexOf(':');
  if (separator <= 0) return null;
  const purchaseId = decoded.slice(0, separator);
  const expiresAt = Number(decoded.slice(separator + 1));
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(now / 1000)) return null;
  return purchaseId;
}
