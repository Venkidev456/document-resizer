import { describe, expect, it } from 'vitest';
import { unzipSync } from 'fflate';
import { createZip, uniqueFileNames } from './zip';

describe('zip helper', () => {
  it('deduplicates and sanitises file names', () => {
    expect(uniqueFileNames(['a.jpg', 'A.jpg', 'a.jpg', 'x/y.pdf', ''])).toEqual([
      'a.jpg',
      'A (2).jpg',
      'a (3).jpg',
      'x_y.pdf',
      'file',
    ]);
  });

  it('round-trips Uint8Array and Blob entries', async () => {
    const zip = await createZip([
      { name: 'one.jpg', data: new Uint8Array([1, 2, 3]) },
      { name: 'one.jpg', data: new Blob([new Uint8Array([4, 5])]) },
    ]);
    expect(zip.type).toBe('application/zip');

    const files = unzipSync(new Uint8Array(await zip.arrayBuffer()));
    expect(Object.keys(files)).toEqual(['one.jpg', 'one (2).jpg']);
    expect(Array.from(files['one.jpg'])).toEqual([1, 2, 3]);
    expect(Array.from(files['one (2).jpg'])).toEqual([4, 5]);
  });
});
