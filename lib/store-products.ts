import { products as fallbackProducts } from '@/lib/catalog';

export type StoreProduct = {
  id?: string;
  slug: string;
  name: string;
  label: string;
  description: string;
  price: number;
  type: 'COURSE' | 'DIGITAL_DOWNLOAD' | 'BUNDLE';
  featured: boolean;
  bullets: string[];
};

export async function getStoreProducts(): Promise<StoreProduct[]> {
  return fallbackProducts;
}

export async function getStoreProduct(slug: string): Promise<StoreProduct | null> {
  const products = await getStoreProducts();
  return products.find((product) => product.slug === slug) ?? null;
}
