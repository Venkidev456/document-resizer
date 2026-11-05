import { describe, expect, it } from 'vitest';
import { durationBucket, enrichEventParams, errorTypeOf, fileTypeOf } from './analytics';

describe('fileTypeOf', () => {
  it('uses the MIME type when present', () => {
    expect(fileTypeOf({ type: 'image/JPEG', name: 'my photo.jpg' })).toBe('image/jpeg');
  });

  it('falls back to the extension when the browser reports no MIME type', () => {
    expect(fileTypeOf({ type: '', name: 'IMG_0001.HEIC' })).toBe('ext:heic');
  });

  it('never returns the file name', () => {
    expect(fileTypeOf({ type: '', name: 'aadhaar-card' })).toBe('unknown');
    expect(fileTypeOf({ type: '', name: 'secret.name with spaces' })).toBe('unknown');
    expect(fileTypeOf(null)).toBe('none');
  });
});

describe('errorTypeOf', () => {
  it.each([
    [new Error('report.pdf is password protected. Unlock it.'), 'password_protected'],
    [new RangeError('Array buffer allocation failed'), 'out_of_memory'],
    [new Error('Your browser ran out of memory'), 'out_of_memory'],
    [new Error('scan.pdf: this file is empty.'), 'empty_file'],
    [new Error('scan.pdf does not look like a valid PDF. It may be renamed or corrupted.'), 'invalid_pdf'],
    [new Error('Could not get canvas context'), 'canvas_unavailable'],
    [new Error('This HEIC photo could not be converted'), 'heic_decode_failed'],
    [Object.assign(new Error('The source image cannot be decoded.'), { name: 'InvalidStateError' }), 'image_decode_failed'],
    [new TypeError('x is not a function'), 'other_typeerror'],
    [undefined, 'unknown'],
  ])('classifies %s as %s', (error, expected) => {
    expect(errorTypeOf(error)).toBe(expected);
  });

  it('does not leak the raw message', () => {
    const type = errorTypeOf(new Error('ramesh-kumar-photo.jpg failed for no known reason'));
    expect(type).not.toContain('ramesh');
  });
});

describe('enrichEventParams', () => {
  it('adds tool_name to funnel events only', () => {
    expect(enrichEventParams('tool_view', { tool: 'merge-pdf' })).toEqual({ tool: 'merge-pdf', tool_name: 'merge-pdf' });
    expect(enrichEventParams('feedback_shown', { tool: 'merge-pdf' })).toEqual({ tool: 'merge-pdf' });
  });

  it('buckets the time between processing_started and the job end for the same tool', () => {
    enrichEventParams('processing_started', { tool: 'split-pdf' }, 1_000);
    expect(enrichEventParams('processing_completed', { tool: 'split-pdf' }, 13_000).duration_bucket).toBe('10s_30s');
    // The start is consumed, so a second end event has no duration.
    expect(enrichEventParams('processing_completed', { tool: 'split-pdf' }, 14_000).duration_bucket).toBeUndefined();
    enrichEventParams('processing_started', { tool: 'split-pdf' }, 0);
    expect(enrichEventParams('processing_cancelled', { tool: 'split-pdf' }, 500).duration_bucket).toBe('under_2s');
  });

  it('mirrors error_type as error_category and labels downloads as batch or single', () => {
    expect(enrichEventParams('processing_failed', { tool: 'x', error_type: 'invalid_pdf' }).error_category).toBe('invalid_pdf');
    expect(enrichEventParams('download_completed', { tool: 'x', file_count: 1 }).batch_or_single).toBe('single');
    expect(enrichEventParams('download_completed', { tool: 'x', file_count: 3, zip: true }).batch_or_single).toBe('batch');
    expect(enrichEventParams('download_completed', { tool: 'x' }).batch_or_single).toBe('single');
  });

  it.each([
    [500, 'under_2s'],
    [5_000, '2s_10s'],
    [45_000, '30s_60s'],
    [120_000, 'over_60s'],
  ])('durationBucket(%i) is %s', (ms, bucket) => {
    expect(durationBucket(ms)).toBe(bucket);
  });
});
