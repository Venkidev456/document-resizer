import { mkdir, readFile, writeFile } from "node:fs/promises";
import { RESIZER_ROUTES } from "../src/data/routes.js";
import { PRESETS } from "../src/data/presets.js";
import { INFO_ROUTES } from "../src/data/pageContent.js";
import { getAllGuides } from "../src/data/guides.js";

const dist = new URL("../dist/", import.meta.url);
const template = await readFile(new URL("index.html", dist), "utf8");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function routePath(pathname) {
  return pathname.replace(/^\/+|\/+$/g, "");
}

function baseDocument(title, description, body, schema, pathname = "/", keywords = "Indian government exam photo resizer, signature resize, image size KB") {
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const siteUrl = process.env.SITE_URL || "https://kbsnap.in";
  return template
    .replace(/<title>.*?<\/title>/s, `<title>${safeTitle}</title>`)
    .replace(/<meta name="description" content=".*?"\s*\/>/, `<meta name="description" content="${safeDescription}" />`)
    .replace("</head>", `<meta name="keywords" content="${escapeHtml(keywords)}" /><meta name="robots" content="index,follow,max-image-preview:large" /><meta property="og:type" content="website" /><meta property="og:site_name" content="KbSnap.in" /><meta property="og:image" content="${siteUrl}/kbsnap-social.png" />\n  </head>`)
    .replace("</head>", `<link rel="canonical" href="${siteUrl}${pathname}" /><meta property="og:title" content="${safeTitle}" /><meta property="og:description" content="${safeDescription}" />\n  </head>`)
    .replace("<body>", `<body>\n    ${body}`)
    .replace("</head>", `<script type="application/ld+json">${JSON.stringify(schema)}</script>\n  </head>`)
    .replaceAll("KBFit", "KbSnap.in")
    .replaceAll("Fit Your KB in Seconds", "One Snap, Exact KB!")
    .replaceAll("/kbfit-logo.svg", "/kbsnap-logo.svg");
}

function resizerPage(preset) {
  const title = `${preset.exam} ${preset.document} Resizer`;
  const description = `Prepare a ${preset.document.toLowerCase()} for ${preset.exam} at ${preset.wPx} by ${preset.hPx} pixels and ${preset.minKB} to ${preset.maxKB} KB.`;
  const faq = [
    {
      "@type": "Question",
      name: `What size is this ${preset.document.toLowerCase()} preset?`,
      acceptedAnswer: { "@type": "Answer", text: `The preset targets ${preset.wPx} × ${preset.hPx} pixels and a ${preset.minKB}–${preset.maxKB} KB JPEG range. Confirm the current official notice before submission.` },
    },
    {
      "@type": "Question",
      name: "Does the image leave my device?",
      acceptedAnswer: { "@type": "Answer", text: "The resizer processes the selected image in browser memory and does not upload it to this application's server." },
    },
  ];
    const body = `<header class="static-brand"><a href="/"><img src="/kbfit-logo.svg" alt="KBFit - Exact KB and dimensions for government forms" /></a></header><main id="seo-content"><p>KBFit</p><h1>${escapeHtml(title)}</h1><p>Prepare your file locally for an online examination application. This page provides a starting preset for ${escapeHtml(preset.exam)} and ${escapeHtml(preset.document.toLowerCase())} uploads.</p><h2>Selected specification</h2><p><strong>Dimensions:</strong> ${preset.wPx} × ${preset.hPx} px. <strong>File size:</strong> ${preset.minKB}–${preset.maxKB} KB. <strong>Format:</strong> ${escapeHtml(preset.format)}.</p><h2>Before you upload</h2><p>${escapeHtml(preset.note)} The exact requirement can vary by notification, category, application stage, or portal implementation. Check the current official examination notice and compare every field before submitting.</p><p><strong>Source check:</strong> ${escapeHtml(preset.sourceLabel)} <a href="${preset.sourceUrl}">Open the relevant authority website</a>. This independent utility is not affiliated with or endorsed by the examination authority.</p><h2>How to prepare the document</h2><p>Choose a sharp, well-lit source image with the complete document visible. Use the crop frame to position the important content without stretching it. Keep signatures horizontal and photographs clear. For a JPEG-only portal, an opaque light background is generally safer than transparency. KBFit performs its work locally in the browser and shows the output dimensions and byte size before download.</p><p>If the file is outside the target range, adjust the crop or source image and process it again. A smaller file is not automatically better: the output still needs enough visual detail to remain legible. Review the downloaded JPEG at full size and retain the original source until the application portal accepts the upload.</p><h2>Frequently asked questions</h2><h3>Is this an official government tool?</h3><p>No. It is an independent preparation utility. The relevant examination authority and its current notification remain the final source of requirements.</p><h3>Are dimensions and file size checked?</h3><p>Yes. The result panel reports the generated pixel dimensions and file size. Download is enabled only when the selected byte range is satisfied.</p></main>`;
  const expandedBody = body.replace("</main>", `<h2>Practical upload checklist</h2><p>Start with the original photograph or a clear scan rather than a screenshot of a messaging application. Cropping a screenshot can add compression artifacts, borders, or an unexpected color profile. Place the paper or face in even light and avoid shadows at the edges. For signatures, use a plain sheet, keep the ink dark enough to read, and leave a small margin around the mark so it is not clipped by the crop.</p><p>After processing, inspect the preview at 100 percent. Confirm that the required content is not cut off, that the background looks clean, and that the file opens as a JPEG. Keep the downloaded filename simple and avoid editing the file again in another application, because a second export can change both dimensions and bytes. If the portal rejects the file, compare its error message with the current notice instead of repeatedly lowering quality.</p><h2>Troubleshooting</h2><p>A very small output may indicate a plain or low-detail source, not a successful upload. A very large output can be caused by texture, noise, glare, or a detailed background. Re-crop the important area and use a cleaner source before changing the target. If a phone rotates the preview unexpectedly, reload the image so its camera orientation can be read again. Browser memory and device performance also vary, so close unused tabs when preparing a large postcard image.</p><p>This page is guidance for preparation, not a submission service. It does not collect the selected image for review and cannot see whether a government portal will accept the result. Always use the official application website, follow its latest instructions, and keep a copy of the original document until the application is complete.</p></main>`);
  const pathname = `/resizer/${preset.slug}/`;
  const keywords = `${preset.exam} ${preset.document} resize, ${preset.exam} photo size, ${preset.exam} signature size, image resize KB India`;
  const schema = { "@context": "https://schema.org", "@graph": [{ "@type": "SoftwareApplication", name: title, operatingSystem: "Web Browser", applicationCategory: "UtilitiesApplication", offers: { "@type": "Offer", price: "0", priceCurrency: "INR" } }, { "@type": "FAQPage", mainEntity: faq }, { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "KBFit", item: "/" }, { "@type": "ListItem", position: 2, name: "Exam Resizers", item: "/" }, { "@type": "ListItem", position: 3, name: title, item: pathname }] }] };
  const relatedLinks = RESIZER_ROUTES.filter((route) => route.presetId !== preset.id).slice(0, 4).map((route) => `<a href="${route.path}">${escapeHtml(route.title)}</a>`).join(" · ");
  const seoBody = expandedBody.replace("</main>", `<h2>More KBFit exam tools</h2><p class="related-links">Explore related document preparation tools: ${relatedLinks}.</p></main>`);
  return baseDocument(title, description, seoBody, schema, pathname, keywords);
}

function infoPage(pathname, content) {
  const body = `<header class="static-brand"><a href="/"><img src="/kbfit-logo.svg" alt="KBFit - Exact KB and dimensions for government forms" /></a></header><main id="seo-content"><p>KBFit</p><h1>${escapeHtml(content.title)}</h1>${content.sections.map(([heading, text]) => `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(text)}</p></section>`).join("")}</main>`;
  return baseDocument(content.title, content.eyebrow, body, { "@context": "https://schema.org", "@type": "WebPage", name: content.title, url: pathname }, `${pathname}/`, `${content.title}, KBFit privacy and exam upload tool`);
}

for (const route of RESIZER_ROUTES) {
  const preset = PRESETS.find((item) => item.id === route.presetId);
  const directory = new URL(`${routePath(route.path)}/`, dist);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL("index.html", directory), resizerPage(preset));
}

for (const [pathname, content] of Object.entries(INFO_ROUTES)) {
  const directory = new URL(`${routePath(pathname)}/`, dist);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL("index.html", directory), infoPage(pathname, content));
}

const siteUrl = process.env.SITE_URL || "https://kbsnap.in";
const guides = getAllGuides();
const guideRoutes = guides.map((guide) => `/guides/${guide.slug}/`);
const guideCategoryRoutes = ["/guides/category/central/", "/guides/category/banking/", "/guides/category/police/", "/guides/category/state-psc/", "/guides/category/judiciary/", "/guides/category/academic/", "/guides/category/defence/", "/guides/category/other/"];
const newRoutes = ["/faq/", "/contact/", "/guides/", "/search/", "/features/", ...guideRoutes, ...guideCategoryRoutes];
const sitemapPaths = [
  "/",
  ...RESIZER_ROUTES.map((route) => route.path),
  ...Object.keys(INFO_ROUTES).map((path) => `${path}/`),
  ...newRoutes,
];
await writeFile(
  new URL("sitemap.xml", dist),
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapPaths
    .map((path) => `<url><loc>${siteUrl}${path}</loc></url>`)
    .join("")}</urlset>`
);
await writeFile(
  new URL("robots.txt", dist),
  "User-agent: *\nAllow: /\nCrawl-delay: 1\nSitemap: /sitemap.xml\n"
);
const sellerId = process.env.ADSENSE_SELLER_ID;
const publisherId = process.env.ADSENSE_PUBLISHER_ID;
const adsTxt = sellerId && publisherId
  ? `google.com, ${publisherId}, DIRECT, ${sellerId}\n`
  : "# Add the exact authorized Google seller line after publisher approval.\n";
await writeFile(new URL("ads.txt", dist), adsTxt);
