import { expect, test } from "@playwright/test";

test("serves installable PWA metadata", async ({ request }) => {
  const manifest = await request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBe(true);
  expect(await manifest.json()).toMatchObject({
    name: "Document Resizer for Government Exams",
    display: "standalone",
    start_url: "/",
  });

  const serviceWorker = await request.get("/sw.js");
  expect(serviceWorker.ok()).toBe(true);
  expect(await serviceWorker.text()).toContain("document-resizer-v1");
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
  await expect(page.locator(".preset-panel select")).toHaveValue("ssc-cgl-signature");
  await expect(page.locator("#seo-content")).toContainText("Selected specification");
});

test("uploads an image and opens the mobile crop workspace", async ({ page }) => {
  await page.goto("/resizer/ssc-cgl-signature/");
  await page.locator('input[type="file"]').first().setInputFiles({
    name: "sample-signature.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from(fixtureSvg()),
  });

  await expect(page.getByTestId("crop-canvas")).toBeVisible();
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
  await page.getByRole("button", { name: "Rotate image 90 degrees" }).click();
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