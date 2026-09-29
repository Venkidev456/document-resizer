import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('KbSnap - Exam Resizer Workflow', () => {
  test('should load exam page', async ({ page }) => {
    await page.goto('/resize/upsc');
    await page.waitForLoadState('networkidle');
    
    // Check exam page loaded
    await expect(page.locator('main')).toBeVisible();
    
    // Check breadcrumb
    await expect(page.locator('a').filter({ hasText: 'Home' })).toBeVisible();
  });

  test('should display document upload area', async ({ page }) => {
    await page.goto('/resize/upsc');
    await page.waitForLoadState('networkidle');
    
    // Each exam document gets its own step with a file input
    await expect(page.getByRole('heading', { name: /Process Your Documents/i })).toBeVisible();
    
    // Should have file inputs
    const fileInputs = page.locator('input[type="file"]');
    expect(await fileInputs.count()).toBeGreaterThan(0);
  });

  test('should navigate through exam pages', async ({ page }) => {
    // Test navigation to different exams
    await page.goto('/resize/ssc-cgl');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/resize/ssc-cgl');
    
    // Navigate to another exam
    await page.goto('/resize/neet-ug');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/resize/neet-ug');
  });

  test('should display tools directory', async ({ page }) => {
    await page.goto('/tools');
    await page.waitForLoadState('networkidle');
    
    // Check page title
    await expect(page.getByRole('heading', { name: 'Exam Directory' })).toBeVisible();
    
    // Check exam links exist
    const upscLink = page.locator('main a[href="/resize/upsc"]').first();
    await expect(upscLink).toBeVisible();
  });

  test('should handle guide page navigation', async ({ page }) => {
    await page.goto('/guides/passport-vs-exam-photo');
    await page.waitForLoadState('networkidle');
    
    // Check guide page loaded
    await expect(page.locator('h1').filter({ hasText: 'Passport' })).toBeVisible();
    
    // Check breadcrumb
    await expect(page.getByRole('link', { name: 'Home', exact: true })).toBeVisible();
  });

  test('should display multiple guides', async ({ page }) => {
    // Test navigation to different guides
    const guides = [
      '/guides/passport-vs-exam-photo',
      '/guides/photo-rejection-reasons',
      '/guides/bank-exam-document-upload'
    ];
    
    for (const guide of guides) {
      await page.goto(guide);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL(guide);
      
      // Check content is present
      const article = page.locator('article');
      await expect(article).toBeVisible();
    }
  });
});
