import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('KbSnap - Tool Workflow', () => {
  test('should load a standard image tool page', async ({ page }) => {
    await page.goto('/tools/resize-image-to-kb');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('a').filter({ hasText: 'Home' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Resize Image in KB/i })).toBeVisible();
  });

  test('should display the file upload area on a tool page', async ({ page }) => {
    await page.goto('/tools/resize-image-to-kb');
    await page.waitForLoadState('networkidle');

    const fileInputs = page.locator('input[type="file"]');
    expect(await fileInputs.count()).toBeGreaterThan(0);
  });

  test('should navigate between tool categories', async ({ page }) => {
    await page.goto('/tools/resize-image-to-kb');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/tools/resize-image-to-kb');

    await page.goto('/tools/compress-pdf');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/tools/compress-pdf');
  });

  test('should display the tools directory', async ({ page }) => {
    await page.goto('/tools');
    await page.waitForLoadState('networkidle');

    await expect(page.getByRole('heading', { name: /Free Image, PDF & Utility Tools/i })).toBeVisible();
    await expect(page.locator('main a[href="/tools/resize-image-to-kb"]').first()).toBeVisible();
  });

  test('should handle guide page navigation', async ({ page }) => {
    await page.goto('/guides/printed-passport-photo-vs-upload-photo');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('h1').filter({ hasText: 'Passport' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Home', exact: true })).toBeVisible();
  });

  test('should display multiple guides', async ({ page }) => {
    const guides = [
      '/guides/printed-passport-photo-vs-upload-photo',
      '/guides/photo-rejection-reasons',
      '/guides/how-to-scan-signature'
    ];

    for (const guide of guides) {
      await page.goto(guide);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL(guide);

      const article = page.locator('article');
      await expect(article).toBeVisible();
    }
  });
});
