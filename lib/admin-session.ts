import { createHmac, timingSafeEqual } from 'node:crypto';

export const ADMIN_SESSION_COOKIE = 'clipwins_admin';
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

function getAdminSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('ADMIN_SESSION_SECRET must contain at least 32 bytes.');
  }
  return secret;
}

function signaturesMatch(expected: Buffer, received: string) {
  if (!/^[\da-f]{64}$/i.test(received)) return false;
  const signature = Buffer.from(received, 'hex');
  return signature.length === expected.length && timingSafeEqual(signature, expected);
}

export function isAdminAuthConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET && Buffer.byteLength(process.env.ADMIN_SESSION_SECRET) >= 32);
}

export function isAdminPasswordValid(password: string) {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) return false;
  const supplied = Buffer.from(password);
  const expected = Buffer.from(configuredPassword);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export function createAdminSessionToken(now = Date.now()) {
  const expiresAt = Math.floor(now / 1000) + ADMIN_SESSION_MAX_AGE_SECONDS;
  const payload = String(expiresAt);
  const signature = createHmac('sha256', getAdminSessionSecret()).update(payload).digest('hex');
  return `${payload}.${signature}`;
}

export function verifyAdminSessionToken(token: string | undefined, now = Date.now()) {
  if (!token) return false;
  const [expiresAt, signature, extra] = token.split('.');
  if (!expiresAt || !signature || extra !== undefined) return false;
  const parsedExpiry = Number(expiresAt);
  if (!Number.isSafeInteger(parsedExpiry) || parsedExpiry <= Math.floor(now / 1000)) return false;
  try {
    const expected = createHmac('sha256', getAdminSessionSecret()).update(expiresAt).digest();
    return signaturesMatch(expected, signature);
  } catch {
    return false;
  }
}

export function isAdminRequestAuthorized(request: Request) {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const token = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`))
    ?.slice(ADMIN_SESSION_COOKIE.length + 1);
  return verifyAdminSessionToken(token);
}

export function hasSameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    const requestUrl = new URL(request.url);
    const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0].trim();
    const forwardedProtocol = request.headers.get('x-forwarded-proto')?.split(',')[0].trim();
    const host = forwardedHost || request.headers.get('host');
    const protocol = forwardedProtocol || requestUrl.protocol.slice(0, -1);
    if (!host || (protocol !== 'http' && protocol !== 'https')) return false;

    const requestOrigin = new URL(`${protocol}://${host}`);
    if (requestOrigin.username || requestOrigin.password || requestOrigin.pathname !== '/' || requestOrigin.search || requestOrigin.hash) {
      return false;
    }
    return new URL(origin).origin === requestOrigin.origin;
  } catch {
    return false;
  }
}
