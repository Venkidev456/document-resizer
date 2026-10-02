import { describe, expect, it } from 'vitest';
import { explainError } from './errorMessages';
import { slugify, smartFileName, smartNameFromFile } from './fileNames';
import { buildSpecChecks, formatFromBytes } from './specChecks';
import { scrubFeedbackNote } from './feedback';
import { searchExams } from '@/data/exams';

describe('explainError', () => {
  it('names the KB target and size when the output is too large', () => {
    const { message, fix, retryable } = explainError('target_too_large', { maxKB: 20, width: 200, height: 230 });
    expect(message).toBe("This photo can't get under 20KB at 200 × 230px.");
    expect(fix).toMatch(/KB limit/);
    expect(retryable).toBe(false);
  });

  it('explains a too-small output with the minimum', () => {
    expect(explainError('target_too_small', { minKB: 50, width: 400, height: 400 }).message).toBe(
      'This photo is too small to reach 50KB at 400 × 400px.'
    );
  });

  it('offers a retry only where trying again can help', () => {
    expect(explainError('out_of_memory').retryable).toBe(true);
    expect(explainError('timeout').retryable).toBe(true);
    expect(explainError('other_typeerror').retryable).toBe(true);
    expect(explainError('heic_decode_failed').retryable).toBe(false);
    expect(explainError('password_protected', { kind: 'pdf' }).retryable).toBe(false);
  });

  it('suggests JPG or PNG for unreadable images', () => {
    expect(explainError('image_decode_failed').fix).toMatch(/JPG or PNG/);
  });

  it('uses PDF wording for PDF tools', () => {
    expect(explainError('unknown', { kind: 'pdf' }).message).toBe("This PDF couldn't be processed.");
  });
});

describe('smartFileName', () => {
  it('builds exam, document and final size names', () => {
    expect(smartFileName('ssc-cgl-photo', 28 * 1024 + 100, 'jpg')).toBe('ssc-cgl-photo-28kb.jpg');
    expect(smartFileName('upsc-signature', 15_000, 'pdf')).toBe('upsc-signature-15kb.pdf');
  });

  it('drops the brand prefix and an earlier KB target', () => {
    expect(smartFileName('kbsnap-signature', 18 * 1024, 'jpg')).toBe('signature-18kb.jpg');
    expect(smartFileName('kbsnap-20kb', 18 * 1024, 'jpg')).toBe('image-18kb.jpg');
    expect(smartFileName('kbsnap-pan-card', 9 * 1024, 'jpg')).toBe('pan-card-9kb.jpg');
  });

  it('keeps only letters, numbers and hyphens', () => {
    expect(smartFileName('../Évêque <photo> 3.5×4.5', 2048, 'JPG')).toBe('eveque-photo-3-5-4-5-2kb.jpg');
    expect(slugify('  --A__b  ')).toBe('a-b');
  });

  it('never reports 0KB', () => {
    expect(smartFileName('photo', 100, 'jpg')).toBe('photo-1kb.jpg');
  });

  it('builds smart names from existing output names, keeping the extension', () => {
    expect(smartNameFromFile('beach-compressed.jpg', 28 * 1024)).toBe('beach-compressed-28kb.jpg');
    expect(smartNameFromFile('Marks 2024-page-1.jpg', 120 * 1024)).toBe('marks-2024-page-1-120kb.jpg');
    expect(smartNameFromFile('docs-pages-2_4-5.pdf', 3000)).toBe('docs-pages-2-4-5-3kb.pdf');
    expect(smartNameFromFile('photo-50kb-compressed.webp', 30 * 1024)).toBe('photo-compressed-30kb.webp');
  });

  it('falls back when the source name has no safe characters', () => {
    expect(smartNameFromFile('फोटो.jpg', 10 * 1024, 'image')).toBe('image-10kb.jpg');
    expect(smartNameFromFile('C:\\x\\.pdf', 2048, 'document')).toBe('document-2kb.pdf');
  });
});

describe('buildSpecChecks', () => {
  const jpg = { sizeBytes: 28 * 1024, width: 200, height: 230, format: 'jpg' as const };

  it('ticks the KB range and pixel size the preset defines', () => {
    const checks = buildSpecChecks(jpg, { minKB: 20, maxKB: 50, width: 200, height: 230 });
    expect(checks).toEqual([
      { id: 'size', passed: true, label: '28KB (limit 20–50KB)' },
      { id: 'dimensions', passed: true, label: '200 × 230px' },
    ]);
  });

  it('warns when a rule is not met', () => {
    const checks = buildSpecChecks({ ...jpg, sizeBytes: 60 * 1024, width: 300 }, { minKB: 20, maxKB: 50, width: 200, height: 230 });
    expect(checks.map((check) => check.passed)).toEqual([false, false]);
    expect(checks[1].label).toBe('300 × 230px (required 200 × 230px)');
  });

  it('never shows a rule the preset does not define', () => {
    expect(buildSpecChecks(jpg, {})).toEqual([]);
    expect(buildSpecChecks(jpg, { maxKB: 50 }).map((check) => check.id)).toEqual(['size']);
    expect(buildSpecChecks({ ...jpg, width: undefined, height: undefined }, { maxKB: 50, width: 200, height: 230 }).map((c) => c.id)).toEqual(['size']);
  });

  it('checks the format only when the preset names one', () => {
    expect(buildSpecChecks(jpg, { format: 'JPG' })).toEqual([{ id: 'format', passed: true, label: 'JPG' }]);
    expect(buildSpecChecks({ ...jpg, format: 'png' }, { format: 'jpeg' })[0]).toMatchObject({ passed: false, label: 'PNG (required JPEG)' });
  });

  it('a 0KB minimum is not a rule', () => {
    expect(buildSpecChecks(jpg, { minKB: 0, maxKB: 50 })[0].label).toBe('28KB (max 50KB)');
  });

  it('reads the format from the file signature', () => {
    expect(formatFromBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpg');
    expect(formatFromBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe('png');
    expect(formatFromBytes(new TextEncoder().encode('%PDF-1.7'))).toBe('pdf');
    expect(formatFromBytes(new Uint8Array([1, 2, 3, 4]))).toBe('unknown');
  });
});

describe('scrubFeedbackNote', () => {
  it('removes emails, phone or roll numbers and links', () => {
    expect(scrubFeedbackNote('mail me at a.b@example.com or 98765 43210')).toBe('mail me at [removed] or [removed]');
    expect(scrubFeedbackNote('roll no 2024123456 see https://x.y/z')).toBe('roll no [removed] see [removed]');
  });

  it('keeps short numbers such as KB sizes', () => {
    expect(scrubFeedbackNote('form said 20 KB min, got 18kb')).toBe('form said 20 KB min, got 18kb');
  });

  it('caps the note at 100 characters', () => {
    expect(scrubFeedbackNote('a'.repeat(300))).toHaveLength(100);
  });
});

describe('searchExams', () => {
  it('matches words in any order and ignores spacing', () => {
    for (const query of ['ssc cgl', 'cgl ssc', 'ssc-cgl', 'ssccgl', 'SSC  CGL']) {
      expect(searchExams(query).map((exam) => exam.id)).toContain('ssc-cgl');
    }
  });

  it('lists exams whose name starts with the query first', () => {
    const [first] = searchExams('neet');
    expect(first.name.toLowerCase().startsWith('neet') || first.id.startsWith('neet')).toBe(true);
  });

  it('returns nothing for unknown exams and everything for an empty query', () => {
    expect(searchExams('zzzz-not-an-exam')).toEqual([]);
    expect(searchExams('  ').length).toBeGreaterThan(100);
  });
});
