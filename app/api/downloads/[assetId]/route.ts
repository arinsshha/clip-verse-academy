import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { readDownloadToken } from '@/lib/download-token';
import { createAssetDownloadUrl } from '@/lib/object-storage';

type RouteContext = { params: Promise<{ assetId: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const { assetId } = await params;
  const token = new URL(request.url).searchParams.get('token');
  const purchaseId = token ? readDownloadToken(token) : null;
  if (!purchaseId) {
    return NextResponse.json({ error: 'This download link is invalid or expired.' }, { status: 401 });
  }

  try {
    const purchase = await prisma.purchase.findUnique({ where: { id: purchaseId } });
    if (!purchase || purchase.status !== 'PAID' || purchase.productSlug !== assetId) {
      return NextResponse.json({ error: 'A verified purchase is required for this download.' }, { status: 403 });
    }

    const asset = await prisma.productAsset.findFirst({
      where: { productSlug: assetId, isPublished: true },
    });
    if (!asset) {
      return NextResponse.json({ error: 'The package file is not available yet.' }, { status: 404 });
    }

    const downloadUrl = await createAssetDownloadUrl({
      storageKey: asset.storageKey,
      filename: asset.name,
    });
    const response = NextResponse.redirect(downloadUrl, 302);
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  } catch (error) {
    console.error('Could not prepare the purchased package download.', error);
    return NextResponse.json({ error: 'The package download is temporarily unavailable.' }, { status: 503 });
  }
}
