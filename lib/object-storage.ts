import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';

let client: S3Client | undefined;

function getStorageConfig() {
  const bucket = process.env.S3_BUCKET;
  const region = process.env.S3_REGION;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
  if (!bucket || !region || !accessKeyId || !secretAccessKey) {
    throw new Error('Private object storage is not configured.');
  }
  return { bucket, region, accessKeyId, secretAccessKey, endpoint: process.env.S3_ENDPOINT || undefined };
}

function getClient(config: ReturnType<typeof getStorageConfig>) {
  if (!client) {
    client = new S3Client({
      region: config.region,
      endpoint: config.endpoint,
      forcePathStyle: Boolean(config.endpoint),
      credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    });
  }
  return client;
}

export function isObjectStorageConfigured() {
  return Boolean(
    process.env.S3_BUCKET
      && process.env.S3_REGION
      && process.env.S3_ACCESS_KEY_ID
      && process.env.S3_SECRET_ACCESS_KEY,
  );
}

export function createAssetStorageKey(productId: string) {
  return `products/${productId}/${randomUUID()}`;
}

export async function createAssetUploadUrl(input: {
  storageKey: string;
  contentType: string;
}) {
  const config = getStorageConfig();
  const command = new PutObjectCommand({
    Bucket: config.bucket,
    Key: input.storageKey,
    ContentType: input.contentType,
  });
  return getSignedUrl(getClient(config), command, { expiresIn: 300 });
}

export async function verifyUploadedAsset(input: { storageKey: string }) {
  const config = getStorageConfig();
  const result = await getClient(config).send(new HeadObjectCommand({
    Bucket: config.bucket,
    Key: input.storageKey,
  }));
  return { sizeBytes: result.ContentLength, contentType: result.ContentType };
}

export async function createAssetDownloadUrl(input: {
  storageKey: string;
  filename: string;
}) {
  const config = getStorageConfig();
  const command = new GetObjectCommand({
    Bucket: config.bucket,
    Key: input.storageKey,
    ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(input.filename)}`,
    ResponseContentType: 'application/octet-stream',
  });
  return getSignedUrl(getClient(config), command, { expiresIn: 60 });
}

export async function deleteStoredAsset(storageKey: string) {
  const config = getStorageConfig();
  await getClient(config).send(new DeleteObjectCommand({
    Bucket: config.bucket,
    Key: storageKey,
  }));
}
