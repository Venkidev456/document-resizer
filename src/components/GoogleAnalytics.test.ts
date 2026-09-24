import { describe, expect, it } from 'vitest';
import { shouldTrackAnalytics } from './GoogleAnalytics';

describe('shouldTrackAnalytics', () => {
  it('excludes crawler user agents', () => {
    const ua = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
    expect(shouldTrackAnalytics(ua, false)).toBe(false);
  });

  it('excludes headless browser automation', () => {
    expect(shouldTrackAnalytics('Mozilla/5.0', true)).toBe(false);
  });

  it('allows standard browser traffic', () => {
    expect(shouldTrackAnalytics('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36', false)).toBe(true);
  });
});
