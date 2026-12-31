import type { MarketSnapshot, NewsItem, Promotion } from '@/types';

const DEFAULT_SITE_URL = 'https://nzvedazcryptohub.io';

function normalizeBaseUrl(value: string | undefined): string {
  const raw = value?.trim() ?? '';
  if (!raw) return DEFAULT_SITE_URL;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return DEFAULT_SITE_URL;
    return parsed.href.replace(/\/+$/, '');
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE_URL = normalizeBaseUrl(process.env.EXPO_PUBLIC_SITE_URL);

export function siteUrl(path: string): string {
  const suffix = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${suffix}`;
}

type CacheEntry = { data: unknown; expiresAt: number };
const cache = new Map<string, CacheEntry>();

type FetchOptions = {
  signal?: AbortSignal;
  force?: boolean;
  timeoutMs?: number;
};

async function fetchJson<T>(
  path: string,
  ttlMs: number,
  { signal, force = false, timeoutMs = 15000 }: FetchOptions = {},
): Promise<T> {
  const cached = cache.get(path);
  if (!force && cached && cached.expiresAt > Date.now()) {
    return cached.data as T;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    const response = await fetch(`${SITE_URL}${path}`, {
      headers: { accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      try {
        const payload = (await response.json()) as { error?: unknown };
        if (typeof payload.error === 'string' && payload.error) message = payload.error;
      } catch {
        // Keep the status-based message.
      }
      throw new Error(message);
    }
    const data = (await response.json()) as T;
    cache.set(path, { data, expiresAt: Date.now() + ttlMs });
    return data;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      if (signal?.aborted) throw error;
      throw new Error('The request timed out. Check your connection and try again.');
    }
    if (error instanceof TypeError) {
      throw new Error('Network request failed. Check your connection and try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', onAbort);
  }
}

export function getCachedMarkets(): MarketSnapshot | null {
  const cached = cache.get('/api/markets');
  if (!cached || cached.expiresAt <= Date.now()) return null;
  return cached.data as MarketSnapshot;
}

export function getCachedNews(): NewsItem[] | null {
  const cached = cache.get('/api/news');
  if (!cached || cached.expiresAt <= Date.now()) return null;
  return cached.data as NewsItem[];
}

export function fetchMarkets(options?: FetchOptions): Promise<MarketSnapshot> {
  return fetchJson<MarketSnapshot>('/api/markets', 60_000, options);
}

export function fetchNews(options?: FetchOptions): Promise<NewsItem[]> {
  return fetchJson<NewsItem[]>('/api/news', 900_000, options);
}

export function fetchPromotions(options?: FetchOptions): Promise<Promotion[]> {
  return fetchJson<Promotion[]>('/api/promotions', 60_000, options);
}
