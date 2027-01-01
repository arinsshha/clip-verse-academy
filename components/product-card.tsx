import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { formatINR } from '@/lib/utils';
type Product = { slug: string; name: string; label: string; description: string; price: number; featured: boolean; bullets: string[] };
export function ProductCard({ product }: { product: Product }) {
  return <article className={`product-card ${product.featured ? 'featured' : ''}`}>
    <div className="product-top"><span className="eyebrow">{product.label}</span>{product.featured && <span className="popular">BEST VALUE</span>}</div>
    <h3>{product.name}</h3><p>{product.description}</p>
    <div className="price">{formatINR(product.price)} <small>one-time</small></div>
    <ul>{product.bullets.map(x => <li key={x}><Check size={16}/>{x}</li>)}</ul>
    <Link className="button button-primary product-cta" href={`/products/${product.slug}`}>Explore product <ArrowUpRight size={17}/></Link>
  </article>;
}
