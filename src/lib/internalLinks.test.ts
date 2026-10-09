import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getAllExams, getExamById } from '@/data/exams';
import { GUIDES } from '@/data/guides';
import { isExamIndexable } from './indexing';
import { getExamRelatedTools, getGuideRelatedTools, getToolLink, isIndexableToolPath } from './internalLinks';

const hrefs = (links: { href: string }[]) => links.map((link) => link.href);

describe('internal links', () => {
  it('only treats existing, indexable tool pages as link targets', () => {
    for (const href of ['/tools/compress-pdf', '/tools/split-pdf', '/tools/resize-image-to-200kb', '/tools/heic-to-jpg', '/tools/resize-image-to-10kb']) {
      expect(isIndexableToolPath(href), href).toBe(true);
    }
    for (const href of ['/tools/jpg-to-pdf-under-200kb', '/tools/resize-image-to-30kb', '/tools/pan-card-photo-resize', '/tools/does-not-exist']) {
      expect(isIndexableToolPath(href), href).toBe(false);
      expect(getToolLink(href), href).toBeUndefined();
    }
  });

  it('every hand-built tool label points to a real route folder', () => {
    for (const slug of ['compress-pdf', 'image-compressor', 'jpg-to-pdf', 'merge-pdf', 'pdf-to-jpg', 'photo-size-checker', 'resize-image-to-kb', 'signature-resize', 'split-pdf']) {
      expect(isIndexableToolPath(`/tools/${slug}`), slug).toBe(true);
      expect(existsSync(path.join(process.cwd(), 'src/app/tools', slug, 'page.tsx')), slug).toBe(true);
    }
  });

  it('links each exam to the photo size page that fits its own limit', () => {
    expect(hrefs(getExamRelatedTools(getExamById('neet-ug')!))).toContain('/tools/resize-image-to-200kb');
    expect(hrefs(getExamRelatedTools(getExamById('ssc-cgl')!))).toContain('/tools/resize-image-to-50kb');
    expect(hrefs(getExamRelatedTools(getExamById('ctet')!))).toContain('/tools/resize-image-to-100kb');

    for (const exam of getAllExams().filter(isExamIndexable)) {
      const photo = exam.documents.find((doc) => doc.type === 'photo')!.spec;
      const sizeLink = getExamRelatedTools(exam).find((link) => /resize-image-to-\d+kb$/.test(link.href));
      if (sizeLink) {
        const kb = Number(sizeLink.href.match(/(\d+)kb$/)![1]);
        expect(kb, exam.id).toBeGreaterThanOrEqual(photo.minKB);
        expect(kb, exam.id).toBeLessThanOrEqual(photo.maxKB);
      }
    }
  });

  it('gives every exam page only indexable, unique related tools and keeps the 100KB PDF link', () => {
    for (const exam of getAllExams()) {
      const links = hrefs(getExamRelatedTools(exam));
      expect(new Set(links).size, exam.id).toBe(links.length);
      expect(links, exam.id).toContain('/tools/compress-pdf-to-100kb');
      for (const href of links) expect(isIndexableToolPath(href), `${exam.id} → ${href}`).toBe(true);
    }
  });

  it('gives every guide at least two indexable tools that are listed in its data', () => {
    for (const guide of GUIDES) {
      expect(guide.relatedTools, guide.slug).toBeDefined();
      for (const href of guide.relatedTools!) expect(isIndexableToolPath(href), `${guide.slug} → ${href}`).toBe(true);
      expect(getGuideRelatedTools(guide).length, guide.slug).toBeGreaterThanOrEqual(2);
    }
  });
});
