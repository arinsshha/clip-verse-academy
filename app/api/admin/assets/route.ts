import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
  createAssetStorageKey,
  createAssetUploadUrl,
  isObjectStorageConfigured,
} from '@/lib/object-storage';
import { hasSameOrigin, isAdminRequestAuthorized } from '@/lib/admin-session';

const uploadSchema = z.object({
  productId: z.literal('skills'),
  name: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(1).max(255),
  sizeBytes: z.number().int().positive().max(1_073_741_824),
  type: z.enum(['ZIP', 'PDF', 'VIDEO', 'OTHER']),
});

export async function GET(request: Request) {
  if (!isAdminRequestAuthorized(request)) {
    return NextResponse.json({ error: 'Admin sign-in is required.' }, { status: 401 });
  }

  const productId = new URL(request.url).searchParams.get('productId') ?? 'skills';
  if (productId !== 'skills') {
    return NextResponse.json({ error: 'Unknown package.' }, { status: 404 });
  }

  try {
    const assets = await prisma.productAsset.findMany({
      where: { productSlug: 'skills' },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({
      assets: assets.map((asset) => ({ ...asset, sizeBytes: asset.sizeBytes?.toString() ?? null })),
    });
  } catch (error) {
    console.error('Could not load package assets.', error);
    return NextResponse.json({ error: 'Package asset records are unavailable.' }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!isAdminRequestAuthorized(request)) {
    return NextResponse.json({ error: 'Admin sign-in is required.' }, { status: 401 });
  }
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 });
  }
  if (!isObjectStorageConfigured()) {
    return NextResponse.json({ error: 'Private S3-compatible storage is not configured.' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }
  const parsed = uploadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid package file details.' }, { status: 400 });
  }

  const storageKey = createAssetStorageKey(parsed.data.productId);
  let uploadUrl: string;
  try {
    uploadUrl = await createAssetUploadUrl({
      storageKey,
      contentType: parsed.data.mimeType,
    });
  } catch (error) {
    console.error('Could not create package upload URL.', error);
    return NextResponse.json({ error: 'Private storage could not prepare the upload.' }, { status: 502 });
  }

  try {
    const asset = await prisma.productAsset.create({
      data: {
        productSlug: parsed.data.productId,
        name: parsed.data.name,
        storageKey,
        mimeType: parsed.data.mimeType,
        sizeBytes: BigInt(parsed.data.sizeBytes),
        type: parsed.data.type,
      },
    });
    return NextResponse.json({
      assetId: asset.id,
      uploadUrl,
      headers: { 'Content-Type': parsed.data.mimeType },
    });
  } catch (error) {
    console.error('Could not save package upload metadata.', error);
    return NextResponse.json({ error: 'Package metadata could not be saved.' }, { status: 503 });
  }
}
