import { prisma } from '@/lib/prisma';
import { isObjectStorageConfigured } from '@/lib/object-storage';
import { downloadableProduct } from '@/lib/payment-products';

export async function isDownloadableProductReady() {
  if (!isObjectStorageConfigured()) return false;

  const asset = await prisma.productAsset.findFirst({
    where: { productSlug: downloadableProduct.slug, isPublished: true },
    select: { id: true },
  });
  return Boolean(asset);
}
