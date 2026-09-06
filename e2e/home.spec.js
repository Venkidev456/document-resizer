import { test, expect } from '@playwright/test';

test.describe('KbSnap - Home Page', () => {
  test('should load home page with hero section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check hero section loads
    await expect(page.locator('h1')).toContainText('One Snap, Exact KB');
  });

  test('should display featured exams section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check featured exams section
    const popularExamsHeading = page.locator('text=Popular Exams');
    await expect(popularExamsHeading).toBeVisible();
    
    // Check exam links exist
    const upscLink = page.locator('a[href="/resize/upsc"]');
    await expect(upscLink).toBeVisible();
  });

  test('should display all page sections', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check all sections are present
    await expect(page.locator('text=How It Works')).toBeVisible();
    await expect(page.locator('text=Frequently Asked Questions')).toBeVisible();
    await expect(page.locator('text=Guides')).toBeVisible();
  });

  test('should navigate to exam tool from featured section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Click on UPSC exam link
    const upscLink = page.locator('a[href="/resize/upsc"]').first();
    await upscLink.click();
    
    // Should be redirected to exam page
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/resize/upsc');
  });

  test('should navigate to all exams page via navbar', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Click on "All Exams" link in navbar
    const allExamsLink = page.locator('a[href="/tools"]').first();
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
