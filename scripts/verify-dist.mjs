import { access, readFile } from "node:fs/promises";

const requiredFiles = [
  "dist/index.html",
  "dist/manifest.webmanifest",
  "dist/kbsnap-icon.svg",
  "dist/sw.js",
  "dist/sitemap.xml",
  "dist/robots.txt",
  "dist/ads.txt",
  "dist/resizer/ssc-cgl-signature/index.html",
  "dist/privacy-policy/index.html",
];

for (const file of requiredFiles) await access(file);

const examPage = await readFile("dist/resizer/ssc-cgl-signature/index.html", "utf8");
const checks = [
  ["canonical URL", /rel="canonical"/],
  ["Open Graph title", /property="og:title"/],
  ["FAQ schema", /FAQPage/],
  ["authority source", /ssc\.gov\.in/],
];

for (const [label, pattern] of checks) {
  if (!pattern.test(examPage)) throw new Error(`Missing ${label} in generated exam page.`);
}

const sitemap = await readFile("dist/sitemap.xml", "utf8");
const urlCount = (sitemap.match(/<url>/g) || []).length;
if (urlCount < 14) throw new Error(`Expected at least 14 sitemap URLs, found ${urlCount}.`);

console.log(`dist verification passed: ${requiredFiles.length} files and ${urlCount} sitemap URLs checked.`);
