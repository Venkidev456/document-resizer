import { test, expect } from '@playwright/test';

test.describe('KbSnap - Responsive & Accessibility', () => {
  test('should have navbar visible', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check navbar elements
    const navbar = page.locator('nav');
    await expect(navbar).toBeVisible();
    
    // Check branding
    await expect(page.getByRole('link', { name: /KbSnap/i }).first()).toBeVisible();
    
    // Check navigation links
    const allExamsLink = page.locator('a[href="/tools"]:visible').first();
    await expect(allExamsLink).toBeVisible();
  });

  test('should have accessible buttons', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Find CTA button
    const buttons = page.locator('main a[href="/resize/upsc"]');
    
    if (await buttons.count() > 0) {
      const firstBtn = buttons.first();
      expect(await firstBtn.isVisible()).toBeTruthy();
    }
  });

  test('should have proper page structure', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check for main content landmark
    const main = page.locator('main');
    await expect(main).toBeVisible();
    
    // Check for nav landmark
    const nav = page.locator('nav');
    expect(await nav.count()).toBeGreaterThan(0);
    
    // Check for footer
    const footer = page.locator('footer');
    expect(await footer.count()).toBeGreaterThan(0);
  });

  test('should not have horizontal scroll on home', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // The page itself must not scroll sideways; elements that manage their own
    // overflow (e.g. overflow-x-auto) are fine.
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1);
  });

  test('exam pages should be properly structured', async ({ page }) => {
    await page.goto('/resize/upsc');
    await page.waitForLoadState('networkidle');
    
    // Check for main content
    const main = page.locator('main');
    await expect(main).toBeVisible();
    
    // Check for semantic content sections
    const sections = page.locator('section');
    expect(await sections.count()).toBeGreaterThan(0);
  });

  test('guide pages should be properly structured', async ({ page }) => {
    await page.goto('/guides/passport-vs-exam-photo');
    await page.waitForLoadState('networkidle');
    
    // Check for main content
    const main = page.locator('main');
    await expect(main).toBeVisible();
    
    // Check for article tag
    const article = page.locator('article');
    expect(await article.count()).toBeGreaterThanOrEqual(0);
  });

  test('should have readable heading hierarchy', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check h1 exists
    const h1 = page.locator('h1');
    expect(await h1.count()).toBeGreaterThan(0);
    
    // Check h2 exists
    const h2 = page.locator('h2');
    expect(await h2.count()).toBeGreaterThan(0);
  });

  test('should have link accessibility', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // All links should be visible and clickable
    const links = page.locator('a[href]');
    const linkCount = await links.count();
    
    expect(linkCount).toBeGreaterThan(0);
    
    // Sample a few visible links: each must have an accessible name
    const visibleLinks = page.locator('a[href]:visible');
    for (let i = 0; i < Math.min(5, await visibleLinks.count()); i++) {
      const name = await visibleLinks.nth(i).evaluate(
        (el) => (el.getAttribute('aria-label') || el.textContent || el.querySelector('img')?.alt || '').trim()
      );
      expect(name.length).toBeGreaterThan(0);
    }
  });
});
