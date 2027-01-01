# Phase 1 architecture notes

## Current boundary

Phase 1 is a branded storefront backed by a static, typed catalogue in `lib/catalog.ts`. The project currently has no persistence or identity provider. Account, checkout, download, and admin data operations remain visible as UI but are explicitly unavailable; their API routes return HTTP 503.

Cart functionality is intentionally excluded. Payment and object-storage helpers are retained as future integration code, but purchase and delivery flows are disabled until a persistence and identity design is selected.

## Future persistence requirements

If persistence is reintroduced, design the data model and provider before enabling account, catalogue administration, orders, payment fulfillment, or downloads. Keep these safety requirements:

1. Store prices as integer paise.
2. Calculate order totals from server-controlled active product records.
3. Verify payment signatures and process provider events idempotently before granting access.
4. Keep digital assets private and issue short-lived links only after authorization.
5. Protect administrative operations with server-side identity and role checks.
