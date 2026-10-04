import { expect, test } from '@playwright/test';
import { createValidPdfBuffer } from './helpers/pdfFixtures.js';
import { createPngBuffer } from './helpers/imageFixtures.js';

// The CSP is report-only, but browsers still fire `securitypolicyviolation` for it. Running each tool
// end to end and collecting those events shows what an enforced policy would block (workers, blob:
// previews, WebAssembly) before the header is switched to enforcing. Third-party ad/analytics hosts
// are out of reach in tests, so violations for them aren't covered here.

const png = () => ({ name: 'photo.png', mimeType: 'image/png', buffer: createPngBuffer(600, 800, [30, 90, 200], { noise: 40 }) });
const pdf = async (name, pages) => ({ name, mimeType: 'application/pdf', buffer: await createValidPdfBuffer(pages) });

const RUNS = [
  { path: '/tools/compress-pdf', files: async () => [await pdf('a.pdf', 2)], action: /^Compress to/ },
  { path: '/tools/merge-pdf', files: async () => [await pdf('a.pdf', 1), png()], action: 'Merge 2 files' },
  { path: '/tools/split-pdf', files: async () => [await pdf('a.pdf', 3)], action: 'Split PDF' },
  { path: '/tools/pdf-to-jpg', files: async () => [await pdf('a.pdf', 1)], action: /^Convert/ },
  { path: '/tools/organize-pdf', files: async () => [await pdf('a.pdf', 2)], action: 'Save PDF' },
  { path: '/tools/rotate-pdf', files: async () => [await pdf('a.pdf', 2)], action: 'Save rotated PDF' },
  { path: '/tools/add-page-numbers', files: async () => [await pdf('a.pdf', 2)], action: 'Add page numbers' },
  { path: '/tools/jpg-to-pdf', files: async () => [png()], action: /^Convert|^Create/ },
  { path: '/tools/image-compressor', files: async () => [png()], action: 'Compress image' },
  { path: '/tools/resize-image-to-kb', files: async () => [png()], action: /^Resize to/ },
];

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'Desktop Chrome', 'One browser is enough to audit the policy.');
  await page.addInitScript(() => {
    localStorage.setItem('document-resizer-consent', 'rejected');
    window.__cspViolations = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      window.__cspViolations.push(`${event.effectiveDirective} ${event.blockedURI}`);
    });
  });
});

for (const run of RUNS) {
  test(`${run.path} runs without CSP violations`, async ({ page }) => {
    await page.goto(run.path);
    await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
    await page.getByTestId('tool-file-input').setInputFiles(await run.files());
    if (run.setup) await run.setup(page);
    await page.locator('[data-tool-hydrated="true"] button:not([aria-hidden])', { hasText: run.action }).first().click();
    await expect(page.getByTestId('tool-result')).toBeVisible({ timeout: 30_000 });

    const violations = [...new Set(await page.evaluate(() => window.__cspViolations))];
    expect(violations.filter((v) => !/googletagmanager|googlesyndication|doubleclick|google-analytics/.test(v))).toEqual([]);
  });
}
