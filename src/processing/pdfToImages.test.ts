import { describe, expect, it } from 'vitest';
import { pageImageName } from './pdfToImages';

describe('pageImageName', () => {
  it('names pages after the source PDF', () => {
    expect(pageImageName('Marksheet 2024.PDF', 3, 'jpeg')).toBe('Marksheet 2024-page-3.jpg');
    expect(pageImageName('C:\\docs\\id.pdf', 1, 'png')).toBe('id-page-1.png');
    expect(pageImageName('.pdf', 2, 'jpeg')).toBe('document-page-2.jpg');
  });
});
