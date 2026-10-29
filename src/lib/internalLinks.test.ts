import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUIDES } from '@/data/guides';
import { getGuideRelatedTools, getToolLink, isIndexableToolPath } from './internalLinks';

describe('internal links', () => {
  it('only treats existing, indexable tool pages as link targets', () => {
    for (const href of ['/tools/compress-pdf', '/tools/split-pdf', '/tools/resize-image-to-kb', '/tools/heic-to-jpg', '/tools/image-compressor']) {
      expect(isIndexableToolPath(href), href).toBe(true);
    }
    for (const href of ['/tools/pan-card-photo-resize', '/tools/does-not-exist', '/tools/resize-image-to-30kb', '/tools/ssc-photo-resizer']) {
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

  it('gives every guide at least two indexable tools that are listed in its data', () => {
    for (const guide of GUIDES) {
      expect(guide.relatedTools, guide.slug).toBeDefined();
      for (const href of guide.relatedTools!) expect(isIndexableToolPath(href), `${guide.slug} → ${href}`).toBe(true);
      expect(getGuideRelatedTools(guide).length, guide.slug).toBeGreaterThanOrEqual(2);
    }
  });
});
