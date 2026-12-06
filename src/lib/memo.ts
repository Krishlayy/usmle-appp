const store = new Map<string, { at: number; value: unknown }>();

/**
 * In-process TTL memo for content that changes rarely (bank list, mnemonic counts, topics).
 * Warm serverless instances answer from memory, so no database round trip. Per instance, never shared.
 */
export async function memoTtl<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;
  const value = await load();
  store.set(key, { at: Date.now(), value });
  return value;
}
