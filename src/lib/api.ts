import { z } from 'zod';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001';
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || API_URL.replace(/^http/, 'ws');

/**
 * Fetch JSON from the SANKALP backend with a timeout and runtime validation,
 * so a slow or malformed response can never hang or break the UI.
 */
export async function fetchJson<T>(
  path: string,
  schema: z.ZodType<T>,
  init: RequestInit & { timeoutMs?: number } = {}
): Promise<T> {
  const { timeoutMs = 5000, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}${path}`, { ...rest, signal: controller.signal });
    if (!res.ok) throw new Error(`${path} responded ${res.status}`);
    return schema.parse(await res.json());
  } finally {
    clearTimeout(timer);
  }
}
