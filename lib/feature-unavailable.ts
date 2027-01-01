export function adminFeatureUnavailable(): Response {
  return Response.json(
    { error: 'This admin feature is not available yet.' },
    { status: 501 },
  );
}

export function authenticationUnavailable(): Response {
  return Response.json(
    { error: 'Authentication is unavailable because no identity provider is configured.' },
    { status: 503 },
  );
}

export function legacyPaymentVerificationUnavailable(): Response {
  return Response.json(
    { error: 'Payment verification now uses the signed Razorpay Payment Link callback.' },
    { status: 410 },
  );
}
