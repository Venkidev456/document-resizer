import { describe, expect, it } from 'vitest';
import { EXAM_GUIDES, countWords } from './examGuides';
import { getExamById } from './exams';
import { COMPRESS_PDF_GUIDE } from './compressPdfGuide';

describe('exam guides', () => {
  it.each(Object.keys(EXAM_GUIDES))('%s has 250+ words of original text for an existing exam', (examId) => {
    expect(getExamById(examId)).toBeDefined();
    expect(countWords(EXAM_GUIDES[examId])).toBeGreaterThanOrEqual(250);
  });

  it('covers the top exam pages', () => {
    expect(Object.keys(EXAM_GUIDES)).toEqual(expect.arrayContaining(['ssc-cgl', 'upsc', 'neet-ug']));
  });

  it('Compress PDF page has 250+ words of original text', () => {
    expect(countWords(COMPRESS_PDF_GUIDE)).toBeGreaterThanOrEqual(250);
  });
});
