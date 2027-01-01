import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { getStoreProduct } from '@/lib/store-products';
import { formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getStoreProduct(slug);
  if (!product) notFound();
  const checkoutEnabled = product.slug === 'skills';
  return <main className="product-page"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">▶</span><span>ClipWins <b>Academy</b></span></Link><Link className="button button-ghost button-small" href="/"><ArrowLeft size={15}/> Back to store</Link></header><div className="product-detail shell"><div className="product-detail-copy"><span className="eyebrow">{product.label}</span><h1>{product.name}</h1><p className="hero-lead">{product.description}</p><ul className="detail-list">{product.bullets.map(b => <li key={b}><Check size={17}/>{b}</li>)}</ul><div className="detail-price">{formatINR(product.price)} <small>listed price</small></div><div className="notice"><span>{checkoutEnabled ? 'Pay securely through Razorpay. Your private package download unlocks only after payment is verified.' : 'Checkout is currently available only for The Skills package.'}</span></div><div className="product-actions"><Link className="button button-primary" href={`/checkout/${product.slug}`}>{checkoutEnabled ? 'Continue to secure checkout' : 'Checkout unavailable'} <ArrowRight size={17}/></Link><Link className="button button-ghost" href="/#pricing">View pricing</Link></div><p className="small-muted">{checkoutEnabled ? 'One-time payment of ₹199. Download access is delivered after payment confirmation.' : 'This product is a preview; secure checkout is not enabled yet.'}</p></div><aside className="detail-aside"><div className="detail-art"><div className="detail-orbit"/><div className="detail-art-inner">CW<span>✦</span></div></div><span className="eyebrow">CLIPWINS ACADEMY</span><h2>Learn. Create. Publish.</h2><p>Everything you need to take your next step in short-form video creation.</p></aside></div></main>;
}
