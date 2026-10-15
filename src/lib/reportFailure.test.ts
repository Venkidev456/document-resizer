import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const scope = {
  setTag: vi.fn(),
  setExtra: vi.fn(),
  setFingerprint: vi.fn(),
};
const captureException = vi.fn();
const withScope = vi.fn((callback: (s: typeof scope) => void) => callback(scope));

vi.mock('@sentry/nextjs', () => ({ withScope, captureException }));

describe('reportFailure', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {});
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('captures processing_failed events in Sentry with tool, stage and code tags', async () => {
    const { trackEvent } = await import('./analytics');

    trackEvent('processing_failed', { tool: 'merge-pdf', error_type: 'invalid_pdf', file_type: 'application/pdf' });

    expect(captureException).toHaveBeenCalledTimes(1);
    expect(scope.setTag).toHaveBeenCalledWith('tool', 'merge-pdf');
    expect(scope.setTag).toHaveBeenCalledWith('code', 'invalid_pdf');
    expect(scope.setFingerprint).toHaveBeenCalledWith(['merge-pdf', 'unknown', 'invalid_pdf']);
    expect(captureException.mock.calls[0][0]).toBeInstanceOf(Error);
  });

  it('keeps the original error when one is supplied', async () => {
    const { reportFailure } = await import('./analytics');
    const err = new Error('real failure');

    reportFailure({ tool: 'split-pdf', stage: 'render', code: 'out_of_memory', err });

    expect(captureException).toHaveBeenCalledWith(err);
  });

  it('does not report other analytics events', async () => {
    const { trackEvent } = await import('./analytics');

    trackEvent('file_selected', { tool: 'merge-pdf' });

    expect(captureException).not.toHaveBeenCalled();
  });
});
