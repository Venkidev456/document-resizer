import { test, expect } from '@playwright/test';

test.describe('KbSnap - Home Page', () => {
  test('should load home page with hero section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check hero section loads
    await expect(page.locator('h1')).toContainText(/One Snap,\s*Exact KB/);
  });

  test('should display popular tools section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    await expect(page.getByRole('heading', { name: /Popular Tools/i }).first()).toBeVisible();
    
    // Check exam links exist
    const upscLink = page.locator('main a[href="/resize/upsc"]').first();
    await expect(upscLink).toBeVisible();
  });

  test('should display all page sections', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check all sections are present
    await expect(page.getByRole('heading', { name: /How It Works/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Frequently Asked Questions/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Guides/i }).first()).toBeVisible();
  });

  test('should navigate to exam tool from featured section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Click on UPSC exam link
    const upscLink = page.locator('main a[href="/resize/upsc"]').first();
    await upscLink.click();
    
    // Should be redirected to exam page
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/resize/upsc');
  });

  test('should navigate to all exams page via navbar', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // "All tools" entry point (navbar on desktop, hub link in page on mobile)
    const allExamsLink = page.locator('a[href="/tools"]:visible').first();
    await allExamsLink.click();
    
    // Should be redirected to tools page
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/tools');
  });

  test('should navigate to guides from featured section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Click on first guide card
    const firstGuide = page.locator('a[href="/guides/passport-vs-exam-photo"]').first();
    await firstGuide.click();
    
    // Should be redirected to guide page
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/guides/passport-vs-exam-photo');
  });
});
