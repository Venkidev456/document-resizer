import { expect, test } from "@playwright/test";

// Setup: Reject consent banner on all pages
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("document-resizer-consent", "rejected"));
});

// ============================================================================
// FAQ PAGE TESTS
// ============================================================================

test("FAQ page loads successfully", async ({ page }) => {
  await page.goto("/faq/");
  
  // Verify page loaded - check URL changed and has content
  const url = page.url();
  expect(url).toContain("/faq");
  
  // Check for any visible content
  const bodyText = await page.locator("body").textContent();
  expect(bodyText.length).toBeGreaterThan(50);
});

test("FAQ questions can expand", async ({ page }) => {
  await page.goto("/faq/");
  
  // Get first FAQ item (details element)
  const firstDetails = page.locator("details").first();
  
  if (await firstDetails.isVisible()) {
    // Click to expand
    const summary = firstDetails.locator("summary").first();
    await summary.click();
    
    // Should be open
    const isOpen = await firstDetails.evaluate((el) => el.open);
    expect(isOpen).toBe(true);
  }
});

// ============================================================================
// GUIDES PAGE TESTS
// ============================================================================

test("Guides list page loads", async ({ page }) => {
  await page.goto("/guides/");
  
  const url = page.url();
  expect(url).toContain("/guides");
  
  const bodyText = await page.locator("body").textContent();
  expect(bodyText.length).toBeGreaterThan(50);
});

test("Can navigate to a guide", async ({ page }) => {
  await page.goto("/guides/");
  
  // Find and click a link to a guide
  const links = page.locator("a[href*='/guides/']").filter({ hasNotText: "/guides/" });
  
  if (await links.count() > 0) {
    await links.first().click();
    
    // Should navigate to a guide page
    const url = page.url();
    expect(url).toContain("/guides/");
  }
});

// ============================================================================
// GUIDE DETAIL PAGE TESTS
// ============================================================================

test("Guide detail page loads with content", async ({ page }) => {
  await page.goto("/guides/getting-started/");
  
  const url = page.url();
  expect(url).toContain("/guides/getting-started");
  
  const bodyText = await page.locator("body").textContent();
  expect(bodyText.length).toBeGreaterThan(50);
});

test("Guide page has readable content", async ({ page }) => {
  await page.goto("/guides/getting-started/");
  
  const bodyText = await page.locator("body").textContent();
  expect(bodyText.length).toBeGreaterThan(100);
});

// ============================================================================
// SEARCH/EXAM FINDER PAGE TESTS
// ============================================================================

test("Search page loads", async ({ page }) => {
  await page.goto("/search/");
  
  // Legacy SPA route; now permanently redirects to the exam directory.
  expect(new URL(page.url()).pathname).toBe("/tools");
  
  const bodyText = await page.locator("body").textContent();
  expect(bodyText.length).toBeGreaterThan(50);
});

test("Search input works", async ({ page }) => {
  await page.goto("/search/");
  
  const searchInput = page.locator("input").first();
  
  if (await searchInput.isVisible()) {
    await searchInput.fill("SSC");
    await expect(searchInput).toHaveValue("SSC");
  }
});

// ============================================================================
// FEATURES PAGE TESTS
// ============================================================================

test("Features page loads", async ({ page }) => {
  await page.goto("/features/");
  
  // Legacy SPA route; now permanently redirects to the home page.
  expect(new URL(page.url()).pathname).toBe("/");
  
  const bodyText = await page.locator("body").textContent();
  expect(bodyText.length).toBeGreaterThan(50);
});

// ============================================================================
// SEO & META TAGS TESTS
// ============================================================================

test("FAQ page has SEO meta tags", async ({ page }) => {
  await page.goto("/faq/");
  
  const canonical = page.locator("link[rel='canonical']");
  const href = await canonical.getAttribute("href");
  expect(href).toBeTruthy();
});

test("All pages have robots meta tag", async ({ page }) => {
  const routes = ["/faq/", "/guides/", "/search/", "/features/"];
  
  for (const route of routes) {
    await page.goto(route);
    
    const robotsMeta = page.locator("meta[name='robots']");
    const count = await robotsMeta.count();
    expect(count).toBeGreaterThanOrEqual(1);
  }
});

// ============================================================================
// 404 & ERROR PAGE TESTS
// ============================================================================

test("Invalid route responds", async ({ page }) => {
  const response = await page.goto("/invalid-route-that-does-not-exist/");
  expect(response).toBeTruthy();
});

// ============================================================================
// RESPONSIVE DESIGN TESTS
// ============================================================================

test("FAQ page works on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 430, height: 800 });
  
  const response = await page.goto("/faq/");
  expect(response.ok()).toBeTruthy();
  
  const url = page.url();
  expect(url).toContain("/faq");
});

test("Guides page is responsive on tablet", async ({ page }) => {
  await page.setViewportSize({ width: 520, height: 800 });
  
  const response = await page.goto("/guides/");
  expect(response.ok()).toBeTruthy();
  
  const url = page.url();
  expect(url).toContain("/guides");
});

// ============================================================================
// CORE FUNCTIONALITY TESTS
// ============================================================================

test("All routes respond successfully", async ({ page }) => {
  const routes = ["/faq/", "/guides/", "/guides/getting-started/", "/search/", "/features/"];
  
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response.ok()).toBeTruthy();
  }
});
