export function getAppOrigin() {
  const configuredUrl = process.env.APP_URL;
  if (!configuredUrl) throw new Error('APP_URL is not configured.');

  const url = new URL(configuredUrl);
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === 'localhost')) {
    throw new Error('APP_URL must use HTTPS outside local development.');
  }
  return url.origin;
}
