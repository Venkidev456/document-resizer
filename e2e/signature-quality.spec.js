import { test, expect } from '@playwright/test';

// Builds a scanned-signature style PNG in the browser: slightly grey paper with grain, dark anti-aliased strokes.
async function makeSignaturePng(page, { width = 1200, height = 500, paper = 246, grain = 5 } = {}) {
  const dataUrl = await page.evaluate(({ width, height, paper, grain }) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = `rgb(${paper},${paper},${paper})`;
    ctx.fillRect(0, 0, width, height);
    const image = ctx.getImageData(0, 0, width, height);
    let seed = 7;
    for (let i = 0; i < image.data.length; i += 4) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const n = (seed % (2 * grain + 1)) - grain;
      image.data[i] += n; image.data[i + 1] += n; image.data[i + 2] += n;
    }
    ctx.putImageData(image, 0, 0);
    ctx.strokeStyle = '#10183a';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(120, 330);
    ctx.bezierCurveTo(300, 40, 420, 460, 600, 200);
    ctx.bezierCurveTo(720, 40, 900, 400, 1080, 160);
    ctx.stroke();
    return canvas.toDataURL('image/png');
  }, { width, height, paper, grain });
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

async function analyse(page, bytes) {
  return page.evaluate(async (base64) => {
    const blob = new Blob([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], { type: 'image/jpeg' });
    const bitmap = await createImageBitmap(blob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let sum = 0; let ink = 0; let darkest = 255; let paperSum = 0; let paperCount = 0;
    const total = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      sum += l;
      if (l < 128) ink += 1;
      if (l < darkest) darkest = l;
      if (l > 150) { paperSum += l; paperCount += 1; }
    }
    return { width: bitmap.width, height: bitmap.height, meanLuma: sum / total, inkShare: ink / total, darkest, paperMean: paperSum / Math.max(1, paperCount) };
  }, Buffer.from(bytes).toString('base64'));
}

async function resizeSignature(page, { preset, cleanup, png, threshold }) {
  await page.goto('/tools/signature-resize');
  await expect(page.locator('[data-tool-hydrated="true"]')).toBeVisible();
  await page.getByRole('button', { name: preset.name }).click();
  await page.getByTestId('tool-file-input').setInputFiles({ name: 'sig.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByTestId('crop-canvas')).toBeVisible();
  const toggle = page.getByLabel('Clean paper background');
  if (cleanup) await toggle.check(); else await toggle.uncheck();
  if (cleanup && threshold) await page.getByLabel(/Cleanup threshold/).fill(String(threshold));
  await page.getByRole('button', { name: /^Resize to \d+KB max$/ }).click();
  const result = page.getByTestId('tool-result');
  // WebKit's JPEG encoding can take several seconds when the suite runs many browsers at once.
  await expect(result).toContainText('Ready to download', { timeout: 30_000 });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    result.getByRole('button', { name: 'Download JPG' }).click(),
  ]);
  const fs = await import('node:fs/promises');
  return fs.readFile(await download.path());
}

const presets = [
  { name: /Small signature/, width: 140, height: 60, maxKB: 20 },
  { name: /Wide signature/, width: 350, height: 150, maxKB: 50 },
  { name: /Square signature/, width: 400, height: 400, maxKB: 100 },
];

for (const preset of presets) {
  test(`signature output keeps ink dark and paper white with cleanup: ${preset.name}`, async ({ page }) => {
    await page.goto('/tools/signature-resize');
    const png = await makeSignaturePng(page);
    const bytes = await resizeSignature(page, { preset, cleanup: true, png });
    expect(bytes.length).toBeLessThanOrEqual(preset.maxKB * 1024);
    expect(bytes.length).toBeGreaterThan(1024);
    const stats = await analyse(page, bytes);
    expect(stats.width).toBe(preset.width);
    expect(stats.height).toBe(preset.height);
    expect(stats.paperMean).toBeGreaterThan(245);
    expect(stats.darkest).toBeLessThan(90);
    expect(stats.inkShare).toBeGreaterThan(0.01);
    expect(stats.inkShare).toBeLessThan(0.4);
  });

  test(`signature output is not brightened or washed out without cleanup: ${preset.name}`, async ({ page }) => {
    await page.goto('/tools/signature-resize');
    const png = await makeSignaturePng(page);
    const bytes = await resizeSignature(page, { preset, cleanup: false, png });
    expect(bytes.length).toBeLessThanOrEqual(preset.maxKB * 1024);
    const stats = await analyse(page, bytes);
    expect(stats.width).toBe(preset.width);
    expect(stats.height).toBe(preset.height);
    // Source paper is ~246 near-white; output must stay close to it rather than blowing out to white.
    expect(stats.paperMean).toBeGreaterThan(235);
    expect(stats.paperMean).toBeLessThan(252);
    expect(stats.darkest).toBeLessThan(90);
  });
}

test('grey scanned paper turns white once the cleanup threshold is lowered', async ({ page }) => {
  await page.goto('/tools/signature-resize');
  const png = await makeSignaturePng(page, { paper: 225, grain: 6 });
  const bytes = await resizeSignature(page, { preset: presets[1], cleanup: true, png, threshold: 200 });
  const stats = await analyse(page, bytes);
  expect(stats.paperMean).toBeGreaterThan(245);
  expect(stats.inkShare).toBeGreaterThan(0.01);
  expect(stats.darkest).toBeLessThan(100);
});
