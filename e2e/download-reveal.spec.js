import { expect, test } from '@playwright/test';
import { createPngBuffer } from './helpers/imageFixtures.js';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('document-resizer-consent', 'rejected'));
});

async function processSignature(page) {
  await page.goto('/tools/signature-resize?min=10&max=20');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByTestId('tool-file-input').setInputFiles({
    name: 'signature.png',
    mimeType: 'image/png',
    buffer: createPngBuffer(600, 260, [250, 250, 250]),
  });
  await expect(page.getByTestId('crop-canvas')).toBeVisible();
  await page.getByRole('button', { name: /^Resize to/ }).click();
  return page.getByTestId('tool-result').getByRole('button', { name: 'Download JPG' });
}

test('successful result brings the download button into view, focuses and announces it', async ({ page }) => {
  const download = await processSignature(page);

  await expect(download).toBeFocused();
  await expect(download).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId('download-ready-announcer')).toHaveText('Your file is ready to download.');
  await expect(download).toHaveClass(/download-ready-pulse/);
  await expect(download).not.toHaveClass(/download-ready-pulse/, { timeout: 5_000 });
});

test('reduced motion skips the pulse but still reveals and focuses the button', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const download = await processSignature(page);

  await expect(download).toBeFocused();
  await expect(download).toBeInViewport({ ratio: 1 });
  await expect(download).not.toHaveClass(/download-ready-pulse/);
});
