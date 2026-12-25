export async function getCacheValue<T>(
  kv: KVNamespace | undefined,
  key: string,
): Promise<T | null> {
  if (!kv) return null;
  return kv.get<T>(key, 'json');
}

export async function setCacheValue(
  kv: KVNamespace | undefined,
  key: string,
  value: unknown,
  ttlSeconds = 60,
): Promise<void> {
  if (!kv) return;
  await kv.put(key, JSON.stringify(value), { expirationTtl: ttlSeconds });
}

export async function deleteCacheValue(kv: KVNamespace | undefined, key: string): Promise<void> {
  if (!kv) return;
  await kv.delete(key);
}
