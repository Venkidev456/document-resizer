import { describe, expect, it } from 'vitest';
import { getAllExams, getExamById } from '@/data/exams';
import { OFFICIAL_SITES } from '@/data/officialSites';
import { buildExamInsights, describeShape, findSameSpecExams } from './examInsights';

describe('exam insights', () => {
  const exams = getAllExams();

  it('describes common shapes', () => {
    expect(describeShape({ w: 240, h: 240, minKB: 0, maxKB: 50 })).toBe('a square (1:1)');
    expect(describeShape({ w: 350, h: 450, minKB: 0, maxKB: 50 })).toContain('35×45mm passport photo');
    expect(describeShape({ w: 560, h: 160, minKB: 0, maxKB: 50 })).toContain('3.5 times wider');
  });

  it('gives every exam page spec-specific points', () => {
    for (const exam of exams) {
      const insights = buildExamInsights(exam, exams);
      expect(insights.points.length, exam.id).toBeGreaterThan(0);
      expect(insights.points.join(' '), exam.id).toContain(exam.name);
    }
  });

  it('makes the generated text distinct between exams', () => {
    const texts = exams.map((exam) => {
      const { points, tips } = buildExamInsights(exam, exams);
      return [...points, ...tips].join(' ');
    });
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('finds exams with the identical photo and signature spec', () => {
    const ssc = getExamById('ssc-cgl')!;
    const same = findSameSpecExams(ssc, exams);
    expect(same.every((other) => other.id !== ssc.id)).toBe(true);
    for (const other of same) {
      expect(other.documents.find((d) => d.type === 'photo')?.spec).toEqual(
        ssc.documents.find((d) => d.type === 'photo')?.spec
      );
    }
  });

  it('only maps official sites for known exams, over https', () => {
    for (const [id, url] of Object.entries(OFFICIAL_SITES)) {
      expect(getExamById(id), id).toBeDefined();
      expect(url.startsWith('https://'), id).toBe(true);
    }
  });
});
