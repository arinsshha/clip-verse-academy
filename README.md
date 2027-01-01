# ClipWins Academy

A Next.js App Router storefront for ClipWins Academy digital products.

## Purchase and download flow

- The Skills package is available for ₹199 through a server-created Razorpay Payment Link.
- The payment callback signature and Razorpay Payment Link status are verified server-side before an order is marked paid.
- The Razorpay `payment_link.paid` webhook provides an idempotent backup confirmation.
- Paid customers receive a signed, seven-day download link. Downloads are served from private S3-compatible object storage using a short-lived signed URL.
- Admins can upload and publish the Skills package file at `/admin/assets`. Customer sign-in, order history, and other admin data tools are not implemented.
- Other product checkouts are not enabled.

The app uses Neon PostgreSQL through Prisma for purchase and asset metadata. Never put database, Razorpay, admin, or storage secrets in client-side variables or source control.
When deploying behind a reverse proxy, configure it to set trusted `X-Forwarded-Host` and `X-Forwarded-Proto` headers to the public request host and protocol; state-changing API routes use them for same-origin validation.

## Local setup

Requirements: Node.js 20.9 or newer and npm.

1. Install dependencies and copy `.env.example` to `.env.local`.
2. Configure Neon `DATABASE_URL` (pooled) and `DIRECT_URL` (direct connection).
3. Configure `APP_URL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and `DOWNLOAD_TOKEN_SECRET`. Use random secrets of at least 32 bytes for the session and download-token secrets.
4. Configure `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`. In the Razorpay dashboard, point the webhook to `${APP_URL}/api/payments/webhook` and subscribe to `payment_link.paid`. The payment callback endpoint is `${APP_URL}/api/payments/callback`.
5. Configure private S3-compatible storage with `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, and optionally `S3_ENDPOINT`.
6. Apply the schema and start the app:

```bash
npm install
npm run db:deploy
npm run dev
```

For local schema development, use `npm run db:migrate` instead of `npm run db:deploy`. The application is available at `http://localhost:3000`; use a public HTTPS `APP_URL` when testing Razorpay callbacks and webhooks.

Run checks with:

```bash
npm test
npm run lint
npm run build
```

## Project layout

- `app/` — storefront, product, checkout, admin, and API routes.
- `components/` — storefront, checkout, and admin interfaces.
- `lib/catalog.ts` — static product and storefront content.
- `lib/object-storage.ts` — private package upload and download signing.
- `prisma/` — Neon/PostgreSQL schema and migrations.
- `docs/original-sales-page.html` — original sales page reference.
