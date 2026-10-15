import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Page from './page';

describe('Sentry example page', () => {
  it('renders the test error trigger', () => {
    const html = renderToStaticMarkup(<Page />);

    expect(html).toContain('Sentry example page');
    expect(html).toContain('Trigger test error');
  });
});
