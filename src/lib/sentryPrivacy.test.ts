import { describe, expect, it } from 'vitest';
import { redactFileText, scrubBreadcrumb, scrubEvent } from './sentryPrivacy';

describe('sentry privacy filters', () => {
  it('redacts any message that mentions a file name', () => {
    expect(redactFileText('My Scan 2024.pdf could not be read.')).toBe('[redacted: message mentioned a file]');
    expect(redactFileText('IMG_0001.HEIC: this file is empty.')).toBe('[redacted: message mentioned a file]');
    expect(redactFileText('invalid_pdf')).toBe('invalid_pdf');
    expect(redactFileText(undefined)).toBeUndefined();
  });

  it('scrubs exception values, user, cookies and console breadcrumbs', () => {
    const event = scrubEvent({
      message: 'photo.jpg failed',
      user: { ip_address: '1.2.3.4' },
      exception: { values: [{ value: 'résumé.pdf is larger than 50 MB' }, { value: 'out_of_memory' }] },
      request: { cookies: { a: 'b' }, headers: { cookie: 'a=b', 'User-Agent': 'x' }, data: 'body' },
      breadcrumbs: [
        { category: 'console', message: 'logged photo.png' },
        { category: 'ui.click', message: 'button.primary' },
        { category: 'navigation', data: { to: '/tools/merge-pdf', note: 'a.pdf' } },
      ],
    });
    expect(event.message).toBe('[redacted: message mentioned a file]');
    expect(event.exception!.values!.map((v) => v.value)).toEqual(['[redacted: message mentioned a file]', 'out_of_memory']);
    expect(event.user).toBeUndefined();
    expect(event.request).toEqual({ headers: { 'User-Agent': 'x' } });
    expect(event.breadcrumbs).toEqual([
      { category: 'ui.click', message: 'button.primary' },
      { category: 'navigation', data: { to: '/tools/merge-pdf', note: '[redacted: message mentioned a file]' } },
    ]);
  });

  it('drops console breadcrumbs', () => {
    expect(scrubBreadcrumb({ category: 'console', message: 'hello' })).toBeNull();
  });
});
