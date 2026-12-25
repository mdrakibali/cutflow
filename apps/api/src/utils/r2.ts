import type { Bindings } from '../types';

export interface R2PresignConfig {
  accountId: string;
  bucketName: string;
  accessKeyId: string;
  secretAccessKey: string;
}

export function buildSourceObjectKey(userId: string, projectId: string, assetId: string): string {
  return `users/${userId}/projects/${projectId}/sources/${assetId}`;
}

export function getR2PresignConfig(env: Bindings | undefined): R2PresignConfig | null {
  if (
    !env?.R2_ACCOUNT_ID ||
    !env?.R2_BUCKET_NAME ||
    !env?.R2_ACCESS_KEY_ID ||
    !env?.R2_SECRET_ACCESS_KEY
  ) {
    return null;
  }
  return {
    accountId: env.R2_ACCOUNT_ID,
    bucketName: env.R2_BUCKET_NAME,
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  };
}

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmacSha256(key: ArrayBuffer | string, message: string): Promise<ArrayBuffer> {
  const rawKey = typeof key === 'string' ? new TextEncoder().encode(key) : key;
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    rawKey,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message));
}

function encodeRfc3986(value: string): string {
  return encodeURIComponent(value).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

/** Zero-dependency AWS SigV4 presigned URL generator for Cloudflare R2 S3-compatible API. */
export async function createR2PresignedUrl(params: {
  config: R2PresignConfig;
  method: 'GET' | 'PUT';
  objectKey: string;
  expiresInSeconds: number;
  query?: Record<string, string>;
  now?: Date;
}): Promise<string> {
  const { config, method, objectKey, expiresInSeconds, query = {}, now = new Date() } = params;
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';
  const host = `${config.accountId}.r2.cloudflarestorage.com`;
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const canonicalUri = `/${encodeRfc3986(config.bucketName)}/${objectKey.split('/').map(encodeRfc3986).join('/')}`;

  const queryEntries: Record<string, string> = {
    ...query,
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${config.accessKeyId}/${credentialScope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(Math.min(Math.max(expiresInSeconds, 60), 3600)),
    'X-Amz-SignedHeaders': 'host',
  };

  const canonicalQuery = Object.keys(queryEntries)
    .sort()
    .map((key) => `${encodeRfc3986(key)}=${encodeRfc3986(queryEntries[key] ?? '')}`)
    .join('&');

  const canonicalRequest = [
    method,
    canonicalUri,
    canonicalQuery,
    `host:${host}\n`,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const requestHash = toHex(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonicalRequest)),
  );
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, credentialScope, requestHash].join('\n');

  const kDate = await hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = await hmacSha256(kDate, region);
  const kService = await hmacSha256(kRegion, service);
  const kSigning = await hmacSha256(kService, 'aws4_request');
  const signature = toHex(await hmacSha256(kSigning, stringToSign));

  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}
