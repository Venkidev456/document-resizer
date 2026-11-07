import { expect, test } from "@playwright/test";

// Mobile device configurations - Top 5 devices
const MOBILE_DEVICES = {
  "iPhone 14 Pro": { width: 430, height: 932 },
  "iPhone 12": { width: 390, height: 844 },
  "Pixel 5": { width: 393, height: 851 },
  "Galaxy S21": { width: 360, height: 800 },
  "OnePlus 9": { width: 412, height: 915 },
};

// Setup: Reject consent banner on all pages
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("document-resizer-consent", "rejected"));
});

// ============================================================================
// MOBILE UI TESTS - TOP 5 DEVICES
// ============================================================================

Object.entries(MOBILE_DEVICES).forEach(([deviceName, viewport]) => {
  test(`[${deviceName}] Page loads successfully (${viewport.width}×${viewport.height})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "networkidle" });
    
    const title = await page.title();
    expect(title).toBeTruthy();
    
    const bodyText = await page.locator("body").textContent();
    expect(bodyText.length).toBeGreaterThan(50);
  });

  test(`[${deviceName}] No horizontal overflow`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "networkidle" });
    
    const bodyWidth = await page.evaluate(() =>
      Math.max(document.body.scrollWidth, document.documentElement.scrollWidth)
    );
    
    expect(bodyWidth).toBeLessThanOrEqual(viewport.width + 2);
  });

  test(`[${deviceName}] UI elements visible`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "networkidle" });
    
    const buttons = await page.locator("button").count();
    expect(buttons).toBeGreaterThan(0);
    
    const headings = await page.locator("h1, h2, h3").count();
    expect(headings).toBeGreaterThan(0);
  });

  test(`[${deviceName}] FAQ page responsive`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/faq/", { waitUntil: "networkidle" });
    
    expect(page.url()).toContain("/faq");
    const bodyText = await page.locator("body").textContent();
    expect(bodyText.length).toBeGreaterThan(50);
  });

  test(`[${deviceName}] Guides page responsive`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/guides/", { waitUntil: "networkidle" });
    
    expect(page.url()).toContain("/guides");
    const bodyText = await page.locator("body").textContent();
    expect(bodyText.length).toBeGreaterThan(50);
  });

  test(`[${deviceName}] Search page responsive`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/search/", { waitUntil: "networkidle" });
    
    // Legacy SPA route; now permanently redirects to the exam directory.
    expect(new URL(page.url()).pathname).toBe("/tools");
    const bodyText = await page.locator("body").textContent();
    expect(bodyText.length).toBeGreaterThan(50);
  });

  test(`[${deviceName}] Features page responsive`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/features/", { waitUntil: "networkidle" });
    
    // Legacy SPA route; now permanently redirects to the home page.
    expect(new URL(page.url()).pathname).toBe("/");
    const bodyText = await page.locator("body").textContent();
    expect(bodyText.length).toBeGreaterThan(50);
  });
});

// ============================================================================
// CROSS-DEVICE CONSISTENCY TESTS
// ============================================================================

test("All routes navigate successfully", async ({ page }) => {
  const routes = { "/": "/", "/faq/": "/faq", "/guides/": "/guides", "/search/": "/tools", "/features/": "/" };
  
  for (const [route, expectedPath] of Object.entries(routes)) {
    await page.goto(route, { waitUntil: "networkidle" });
    expect(new URL(page.url()).pathname).toBe(expectedPath);
  }
});

test("No console errors across all routes", async ({ page }) => {
  const errors = [];

  page.on("console", (msg) => {
    const source = msg.location()?.url;
    const firstParty = !source || new URL(source).hostname === "localhost";
    // Preconnect hints to ad/analytics hosts fail when the test machine has no DNS; that isn't a page error.
    const offlinePreconnect = msg.text().startsWith("Failed to preconnect");
    if (msg.type() === "error" && firstParty && !offlinePreconnect) errors.push(msg.text());
  });

  page.on("pageerror", (err) => {
    errors.push(err.message);
  });

  const routes = ["/", "/faq/", "/guides/", "/search/", "/features/"];
  for (const route of routes) {
    await page.goto(route, { waitUntil: "networkidle" });
    await page.waitForLoadState("domcontentloaded");
  }

  expect(errors).toHaveLength(0);
});
