import { describe, expect, it } from 'vitest';
import { errorTypeOf, fileTypeOf } from './analytics';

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
