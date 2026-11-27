import type { BeforeSendEvent } from '@vercel/analytics/react';

/**
 * Sanitizes Vercel Web Analytics events before transmission so that
 * query strings, hash fragments (e.g. #qr=<token>), codes, or any
 * potentially sensitive URL parameters are never sent to analytics.
 */
export function sanitizeAnalyticsEvent<T extends BeforeSendEvent>(event: T): T | null {
  if (!event || typeof event.url !== 'string' || !event.url.trim()) {
    return null;
  }

  try {
    const parsed = new URL(event.url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    const cleanPathname = parsed.pathname.startsWith('/') ? parsed.pathname : `/${parsed.pathname}`;
    return {
      ...event,
      url: `${parsed.origin}${cleanPathname}`,
    };
  } catch {
    return null;
  }
}
