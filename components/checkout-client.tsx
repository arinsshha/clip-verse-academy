'use client';

import { useRef, useState } from 'react';
import { COURSE_PRICING } from '@/lib/pricing';
import { formatINR } from '@/lib/utils';

export default function CheckoutClient({
  productSlug,
  configured,
}: {
  productSlug: string;
  configured: boolean;
}) {
  const checkoutKey = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function beginCheckout() {
    setBusy(true);
    setError('');
    checkoutKey.current ??= crypto.randomUUID();

    try {
      const response = await fetch('/api/checkout/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productSlug, checkoutKey: checkoutKey.current }),
      });
      const result = await response.json() as { paymentUrl?: string; error?: string };
      if (!response.ok || !result.paymentUrl) {
        throw new Error(result.error || 'Could not start secure checkout.');
      }

      const paymentUrl = new URL(result.paymentUrl);
      if (paymentUrl.protocol !== 'https:') {
        throw new Error('Razorpay returned an invalid checkout link.');
      }
      window.location.assign(paymentUrl.toString());
    } catch (checkoutError) {
      checkoutKey.current = null;
      setError(checkoutError instanceof Error ? checkoutError.message : 'Could not start secure checkout.');
      setBusy(false);
    }
  }

  if (!configured) {
    return <p className="auth-error" role="status">Checkout is not ready yet. The server must be configured and the package file published in admin before payment can be accepted.</p>;
  }

  return <>
    <button className="button button-primary" disabled={busy} onClick={() => void beginCheckout()}>
      {busy ? 'Preparing secure payment…' : `Pay ${formatINR(COURSE_PRICING.currentPrice)} securely`}
    </button>
    {error && <p className="auth-error" role="alert">{error}</p>}
  </>;
}
