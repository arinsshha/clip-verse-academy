import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { deleteStoredAsset, verifyUploadedAsset } from '@/lib/object-storage';
import { hasSameOrigin, isAdminRequestAuthorized } from '@/lib/admin-session';

const updateSchema = z.object({ isPublished: z.boolean() });
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isAdminRequestAuthorized(request)) {
    return NextResponse.json({ error: 'Admin sign-in is required.' }, { status: 401 });
  }
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid package asset update.' }, { status: 400 });
  }

  const { id } = await params;
  let asset;
  try {
    asset = await prisma.productAsset.findFirst({ where: { id, productSlug: 'skills' } });
  } catch (error) {
    console.error('Could not load package asset for update.', error);
    return NextResponse.json({ error: 'Package asset records are unavailable.' }, { status: 503 });
  }
  if (!asset) return NextResponse.json({ error: 'Package asset not found.' }, { status: 404 });

  if (!parsed.data.isPublished) {
    try {
      await prisma.productAsset.update({ where: { id }, data: { isPublished: false } });
      return NextResponse.json({ updated: true });
    } catch (error) {
      console.error('Could not unpublish package asset.', error);
      return NextResponse.json({ error: 'Package asset could not be unpublished.' }, { status: 503 });
    }
  }

  let uploaded: Awaited<ReturnType<typeof verifyUploadedAsset>>;
  try {
    uploaded = await verifyUploadedAsset({ storageKey: asset.storageKey });
  } catch (error) {
    console.error('Could not verify uploaded package file.', error);
    return NextResponse.json({ error: 'The uploaded file could not be verified in private storage.' }, { status: 502 });
  }
  if (!uploaded.sizeBytes || BigInt(uploaded.sizeBytes) !== asset.sizeBytes) {
    return NextResponse.json({ error: 'The uploaded file size does not match the submitted file.' }, { status: 422 });
  }
  if (uploaded.contentType !== asset.mimeType) {
    return NextResponse.json({ error: 'The uploaded file type does not match the submitted file.' }, { status: 422 });
  }

  try {
    await prisma.$transaction([
      prisma.productAsset.updateMany({
        where: { productSlug: 'skills', isPublished: true },
        data: { isPublished: false },
      }),
      prisma.productAsset.update({
        where: { id },
        data: {
          isPublished: true,
          sizeBytes: BigInt(uploaded.sizeBytes),
          mimeType: uploaded.contentType,
        },
      }),
    ]);
    return NextResponse.json({ updated: true });
  } catch (error) {
    console.error('Could not publish package asset.', error);
    return NextResponse.json({ error: 'Package asset could not be published.' }, { status: 503 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isAdminRequestAuthorized(request)) {
    return NextResponse.json({ error: 'Admin sign-in is required.' }, { status: 401 });
  }
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: 'Request origin is not allowed.' }, { status: 403 });
  }

  const { id } = await params;
  let asset;
  try {
    asset = await prisma.productAsset.findFirst({ where: { id, productSlug: 'skills' } });
  } catch (error) {
    console.error('Could not load package asset for deletion.', error);
    return NextResponse.json({ error: 'Package asset records are unavailable.' }, { status: 503 });
  }
  if (!asset) return NextResponse.json({ error: 'Package asset not found.' }, { status: 404 });
  if (asset.isPublished) {
    return NextResponse.json({ error: 'Unpublish the package file before deleting it.' }, { status: 409 });
  }

  try {
    await deleteStoredAsset(asset.storageKey);
  } catch (error) {
    console.error('Could not delete package file from private storage.', error);
    return NextResponse.json({ error: 'The package file could not be deleted from storage.' }, { status: 502 });
  }

  try {
    await prisma.productAsset.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('Could not delete package asset metadata.', error);
    return NextResponse.json({ error: 'The file was removed from storage, but its metadata could not be removed.' }, { status: 503 });
  }
}
