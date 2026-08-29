import { expect, test } from "@playwright/test";

test("serves installable PWA metadata", async ({ request }) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);
  expect(await manifest.json()).toMatchObject({
    name: "KbSnap.in - Exam Upload Tool",
    display: "standalone",
    start_url: "/",
  });

  const serviceWorker = await request.get("/sw.js");
  expect(serviceWorker.ok()).toBe(true);
  expect(await serviceWorker.text()).toContain("kbsnap-v2");
});

function fixtureSvg() {
  const rectangles = Array.from({ length: 900 }, (_, index) => {
    const x = (index * 37) % 900;
    const y = (index * 61) % 700;
    const color = `hsl(${(index * 47) % 360} 70% 52%)`;
    return `<rect x="${x}" y="${y}" width="48" height="42" fill="${color}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="700"><rect width="100%" height="100%" fill="white"/>${rectangles}</svg>`;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("document-resizer-consent", "rejected"));
});

test("opens an exam route with its preset selected", async ({ page }) => {
  await page.goto("/resizer/ssc-cgl-signature/");

  await expect(page).toHaveTitle(/SSC CGL 2026 Signature Resizer/i);
  await expect(page.getByTestId("preset-combobox-trigger")).toContainText("SSC CGL 2026");
  await expect(page.getByTestId("preset-combobox-trigger")).toContainText("Signature");
  await expect(page.locator("#seo-content")).toContainText("Selected specification");
  await expect(page.locator(".app-tagline")).toContainText("One Snap, Exact KB!");
  await expect(page.locator(".copyright")).toContainText("© 2026 KbSnap.in");
  await expect(page.locator(".brand-logo")).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Site links" })).toContainText("Privacy");
});

test("searches and switches presets through the categorized combobox", async ({ page }) => {
  await page.goto("/resizer/ssc-cgl-signature/");

  await page.getByTestId("preset-combobox-trigger").click();
  await page.getByTestId("preset-search-input").fill("upsc ias");
  await page.getByRole("option", { name: /UPSC IAS.*Photograph/ }).click();

  await expect(page.getByTestId("preset-combobox-trigger")).toContainText("UPSC IAS");
  await expect(page.locator(".spec-strip")).toContainText("350×350");
});

test("switches document type with the doc-type toggle", async ({ page }) => {
  await page.goto("/resizer/ssc-gd-photo/");

  const toggle = page.getByRole("group", { name: "Document type" });
  await expect(toggle).toBeVisible();
  await toggle.getByRole("button", { name: "Signature" }).click();

  await expect(page.getByTestId("preset-combobox-trigger")).toContainText("Signature");
  await expect(page.locator(".spec-strip")).toContainText("708×236");
});

test("exposes editable dimensions for the custom specification preset", async ({ page }) => {
  await page.goto("/resizer/custom-spec/");

  const panel = page.getByTestId("custom-spec-panel");
  await expect(panel).toBeVisible();
  await panel.getByLabel("Width (px)").fill("400");
  await panel.getByLabel("Height (px)").fill("500");

  await expect(page.locator(".spec-strip")).toContainText("400×500");
});

test("shows brightness/contrast adjustments and a signature cleanup toggle for signature docs", async ({ page }) => {
  await page.goto("/resizer/ssc-cgl-signature/");
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "adjustments-signature.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(fixtureSvg()),
  });

  const panel = page.getByTestId("adjustments-panel");
  await expect(panel).toBeVisible();
  await expect(panel.getByLabel("Brightness")).toBeVisible();
  await expect(panel.getByLabel("Contrast")).toBeVisible();
  await expect(page.getByText("Clean up signature background")).toBeVisible();
});

test("uploads an image and opens the mobile crop workspace", async ({ page }) => {
  await page.goto("/resizer/ssc-cgl-signature/");
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "sample-signature.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(fixtureSvg()),
  });

  await expect(page.getByTestId("crop-canvas")).toBeVisible();
  await expect(page.getByRole("img", { name: "Source document preview" })).toBeVisible();
  await expect(page.locator(".source-preview")).toHaveCount(0);
  await expect(page.locator(".crop-dimensions")).toContainText("Original");
  await expect(page.locator(".crop-dimensions")).toContainText("Output 708 × 236 px");
  const cropFrame = page.getByTestId("crop-canvas");
  const cropBox = await cropFrame.boundingBox();
  expect(cropBox.width).toBeLessThanOrEqual(360);
  expect(cropBox.height / cropBox.width).toBeCloseTo(236 / 708, 2);
  await expect(page.getByLabel("Zoom document preview")).toBeVisible();
  await page.getByTestId("process-button").click();
  await expect(page.locator("body")).toContainText(/KB|Something went wrong processing/i);
});

test("accepts a dropped image and exposes rotation controls", async ({ page }) => {
  await page.goto("/resizer/ssc-cgl-signature/");
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "dropped-signature.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(fixtureSvg()),
  });

  await expect(page.getByRole("button", { name: "Rotate image 90 degrees" })).toBeVisible();
  const zoom = page.getByLabel("Zoom document preview");
  await zoom.fill("2");
  await page.getByRole("button", { name: "Rotate image 90 degrees" }).click();
  await expect(page.getByTestId("reset-button")).toBeVisible();
  await page.getByTestId("reset-button").click();
  await expect(zoom).toHaveValue("1");
  await expect(page.getByTestId("crop-canvas")).toBeVisible();
});

test("switches primary workflow copy to Hindi", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Language").selectOption("hi");
  await expect(page.locator(".workflow-steps")).toContainText("चुनें");
  await expect(page.locator(".upload-title")).toContainText("अपनी इमेज");
});

test("shows privacy choices and keeps optional services off by default", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("document-resizer-consent"));
  await page.goto("/");
  const banner = page.getByRole("complementary", { name: "Privacy choices" });
  await expect(banner).toBeVisible();
  await banner.getByRole("button", { name: "Use essential only" }).click();
  await expect(banner).toBeHidden();
  await expect(page.locator(".ad-slot")).toHaveCount(0);
});

test("reopens privacy choices from the privacy page", async ({ page }) => {
  await page.goto("/privacy-policy/");
  await page.getByRole("button", { name: "Privacy choices" }).click();
  await expect(page.getByRole("complementary", { name: "Privacy choices" })).toBeVisible();
});

test("keeps the mobile layout inside the viewport with touch-sized controls", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");

  const layout = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    controlHeights: [...document.querySelectorAll("button, select")].map((element) => element.getBoundingClientRect().height),
  }));

  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(Math.min(...layout.controlHeights)).toBeGreaterThanOrEqual(40);
  const privacy = page.locator(".privacy-pill");
  expect(await privacy.evaluate((element) => getComputedStyle(element).whiteSpace)).toBe("nowrap");
});

test("uses the wider workspace without horizontal overflow on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/resizer/upsc-ias-photo/");

  const layout = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    contentWidth: document.querySelector(".app-main")?.getBoundingClientRect().width,
  }));

  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
  expect(layout.contentWidth).toBeLessThan(layout.viewportWidth);
});

test("reloads the app shell while offline after the first visit", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    if ("serviceWorker" in navigator) await navigator.serviceWorker.ready;
  });
  await page.reload();
  await context.setOffline(true);
  await page.reload();

  await expect(page.locator("h1")).toContainText("KbSnap.in");
  await expect(page.getByText("Drop your image here")).toBeVisible();
});

test("exposes accessible upload and status semantics", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("group", { name: "Upload an image" })).toBeVisible();
  await expect(page.locator('meta[name="apple-mobile-web-app-capable"]')).toHaveAttribute("content", "yes");

  await page.locator('input[type="file"]').first().setInputFiles({
    name: "accessible-signature.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(fixtureSvg()),
  });
  const processButton = page.getByTestId("process-button");
  await expect(processButton).toHaveAttribute("aria-busy", "false");
  await processButton.click();
  await expect(processButton).toHaveAttribute("aria-busy", "false");
  const gauge = page.getByTestId("size-gauge");
  if (await gauge.count()) await expect(gauge).toHaveAttribute("aria-live", "polite");
});

test("shows one KbSnap.in logo on informational pages", async ({ page }) => {
  await page.goto("/privacy-policy/");
  await expect(page.locator(".info-brand-logo")).toHaveCount(1);
  await expect(page.locator(".info-brand-logo")).toHaveAttribute("alt", /KbSnap/);
});

test("includes the KbSnap.in logo in the static exam page", async ({ request }) => {
  const response = await request.get("/resizer/ssc-cgl-signature/");
  expect(response.ok()).toBe(true);
  expect(await response.text()).toContain('src="/kbsnap-logo.svg"');
});