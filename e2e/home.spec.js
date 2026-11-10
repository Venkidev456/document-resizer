import { test, expect } from '@playwright/test';

test.describe('KbSnap - Home Page', () => {
  test('should load home page with hero section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check hero section loads
    await expect(page.locator('h1')).toContainText('Resize Photos, Signatures & PDFs to the Exact KB');
    await expect(page.getByText('One Snap, Exact KB!').first()).toBeVisible();
  });

  test('should offer image and PDF tasks in the hero section', async ({ page }) => {
    await page.goto('/');
    const tasks = page.getByRole('group', { name: 'Popular tasks' });
    for (const href of ['/tools/resize-image-to-kb', '/tools/signature-resize', '/tools/compress-pdf', '/tools/merge-pdf', '/tools/jpg-to-pdf', '/tools']) {
      await expect(tasks.locator(`a[href="${href}"]`)).toBeVisible();
    }
    await expect(page.getByRole('heading', { name: /Popular Tools/i }).first()).toBeVisible();
  });

  test('should display popular tools section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    await expect(page.getByRole('heading', { name: /Popular Tools/i }).first()).toBeVisible();
    
    const toolLink = page.locator('main a[href="/tools/resize-image-to-kb"]').first();
    await expect(toolLink).toBeVisible();
  });

  test('should display all page sections', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check all sections are present
    await expect(page.getByRole('heading', { name: /How It Works/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Frequently Asked Questions/i }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /Guides/i }).first()).toBeVisible();
  });

  test('should navigate to a tool from the popular tools section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const toolLink = page.locator('main a[href="/tools/resize-image-to-kb"]').first();
    await toolLink.click();
    
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL(/\/tools\/resize-image-to-kb/);
  });

  test('should navigate to the tools page via navbar', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const toolsLink = page.locator('a[href="/tools"]:visible').first();
    await toolsLink.click();
    
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/tools');
  });

  test('should navigate to guides from featured section', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Click on first guide card
    const firstGuide = page.locator('a[href="/guides/kb-pixels-dpi-explained"]').first();
    await firstGuide.click();
    
    // Should be redirected to guide page
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/guides/kb-pixels-dpi-explained');
  });
});
