import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PriceTag } from '@/components/price-tag';
import { getStoreProduct } from '@/lib/store-products';
import { formatINR } from '@/lib/utils';
import { isPaymentLinkCheckoutConfigured } from '@/lib/razorpay';
import CheckoutClient from '@/components/checkout-client';
import { isDownloadableProductReady } from '@/lib/package-availability';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Secure checkout | ClipWins Academy' };

export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getStoreProduct(slug);
  if (!product) notFound();
  let checkoutConfigured = isPaymentLinkCheckoutConfigured();
  if (checkoutConfigured && slug === 'skills') {
    try {
      checkoutConfigured = await isDownloadableProductReady();
    } catch (error) {
      console.error('Could not verify package availability for checkout.', error);
      checkoutConfigured = false;
    }
  }

  return <main className="product-page">
    <header className="site-header">
      <Link className="brand" href="/"><span className="brand-mark">▶</span><span>ClipWins <b>Academy</b></span></Link>
      <Link className="button button-ghost button-small" href={`/products/${product.slug}`}><ArrowLeft size={15}/> Back to product</Link>
    </header>
    <div className="shell account-wrap">
      <span className="eyebrow">CHECKOUT</span>
      <h1>{checkoutConfigured ? <>Secure <span className="gradient-text">checkout.</span></> : <>Checkout setup is <span className="gradient-text">incomplete.</span></>}</h1>
      <section className="checkout-panel">
        <div>
          <span className="eyebrow">YOUR PRODUCT</span>
          <h2>{product.name}</h2>
          {product.description && <p>{product.description}</p>}
          <div className="detail-price">{slug === 'skills' ? <PriceTag/> : formatINR(product.price)}</div>
        </div>
        {slug === 'skills'
          ? <CheckoutClient productSlug={slug} configured={checkoutConfigured} />
          : <p className="auth-error" role="status">Checkout is currently available only for The Skills package.</p>}
      </section>
    </div>
  </main>;
}
