import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeAnalyticsEvent } from './analytics';

test('sanitizeAnalyticsEvent preserves origin and pathname for clean URLs', () => {
  const input = { type: 'pageview' as const, url: 'https://coram.vercel.app/' };
  const result = sanitizeAnalyticsEvent(input);
  assert.deepEqual(result, { type: 'pageview', url: 'https://coram.vercel.app/' });
  assert.notEqual(result, input);
});

test('sanitizeAnalyticsEvent strips query parameters and hash fragments (QR tokens, codes, etc.)', () => {
  const withHash = sanitizeAnalyticsEvent({
    type: 'pageview',
    url: 'https://coram.vercel.app/#qr=abc123opaqueTokenValue',
  });
  assert.deepEqual(withHash, { type: 'pageview', url: 'https://coram.vercel.app/' });

  const withQuery = sanitizeAnalyticsEvent({
    type: 'pageview',
    url: 'https://coram.vercel.app/?qr=secretToken&code=675421&name=Maria',
  });
  assert.deepEqual(withQuery, { type: 'pageview', url: 'https://coram.vercel.app/' });

  const withBoth = sanitizeAnalyticsEvent({
    type: 'event',
    url: 'https://coram.vercel.app/app?autostart=1#patient=123',
  });
  assert.deepEqual(withBoth, { type: 'event', url: 'https://coram.vercel.app/app' });
});

test('sanitizeAnalyticsEvent rejects malformed or non-HTTP(S) URLs', () => {
  assert.equal(sanitizeAnalyticsEvent({ type: 'pageview', url: '' }), null);
  assert.equal(sanitizeAnalyticsEvent({ type: 'pageview', url: 'not-a-valid-url' }), null);
  assert.equal(
    sanitizeAnalyticsEvent({ type: 'pageview', url: 'javascript:alert(1)' }),
    null
  );
});
