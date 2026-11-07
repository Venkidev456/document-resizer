# PDF + Image Tools Expansion — Phase 0 Baseline

Date captured: 2026-09-24
Scope: Discovery/inventory only. No feature code, dependencies, or routes were changed to
produce this document.

> **Status:** historical snapshot. The exam routes listed in §2 (`/resize/[examId]`,
> `/exams/*`) have since been removed and 301-redirect to general tools
> (`src/data/legacyRedirects.js`). See §12 for the current quality safeguards.

## 1. Build & test commands

| Command | Purpose | Result |
|---|---|---|
| `npm run build` | Production build (`next build`, Turbopack) | ✅ Success — compiled in 5.1s, TypeScript finished in 765ms, 153 static/SSG pages generated |
| `npm test` | Unit tests (`vitest run src`) | ✅ 10 test files, 113 tests passed (2.03s) |
| `npm run test:e2e` | E2E tests (`playwright test`, 4 browser projects) | See §7 — pre-existing failures, none caused by this session |
| `npm run lint` | `next lint` (no dedicated eslint config file; uses Next.js defaults) | Not run in this baseline pass |
| `npm run dev` / `npm start` | Dev / prod server | N/A |

Other scripts: `test:coverage` (vitest + v8 coverage), `test:e2e:ui`, `test:e2e:report`,
`generate:social-preview`.

## 2. Existing routes (from `next build` output + `src/app/sitemap.ts`)

**Static pages:** `/`, `/about`, `/contact` (+ `/api/contact` route handler), `/faq`,
`/privacy`, `/terms`, `/tools`, `/robots.txt`, `/sitemap.xml`.

**Existing tool pages (`/tools/*`):**
- `/tools/resize-image-to-kb`
- `/tools/signature-resize`
- `/tools/pan-card-photo-resize`
- `/tools/jpg-to-pdf` — **single-image → single-page PDF only** (100/200/500KB quick
  targets); the master spec's Phase 2 (multi-image JPG→PDF with reordering) would need to
  upgrade this route in place rather than create a duplicate.

**Dynamic/SSG routes:**
- `/resize/[examId]` — 112 exams (127+ historically referenced in repo memory; current data
  set is 112 exams per repo memory notes)
- `/exams/[category]` — 8 categories (central, banking, police, state-psc, judiciary,
  academic, defence, other)
- `/guides/[slug]` and `/guides/category/[slug]`

**Sitemap generation (`src/app/sitemap.ts`):** hardcoded `staticRoutes` array for `/`, `/tools`
and each `/tools/*` page (priority 0.9) plus data-driven routes from `getAllExams()`,
`CATEGORY_DESCRIPTIONS`, and `getGuideStaticParams()`. **New tool routes must be added
manually to this array** — there is no auto-discovery of `/tools/*` subdirectories.

**robots.txt** (`public/robots.txt`):
```
User-agent: *
Allow: /
Crawl-delay: 1
Sitemap: https://www.kbsnap.in/sitemap.xml
```
No disallow rules exist that would block a new `/tools/*` route.

**Hosting:** Vercel (previously Netlify). The `kbsnap.in/*` → 301 → `www.kbsnap.in/*` rule and
the legacy `/resizer/*` redirects are in `next.config.js`. No rewrites to worry about.

## 3. Dependencies (`package.json`)

**Relevant existing dependencies:**
- `pdf-lib@^1.17.1` — used today for single-page PDF creation (`PDFDocument.create()` +
  `embedJpg()` + `addPage()`), see `compressToPdfTarget()` in processingEngine.ts.
- `heic2any@^0.0.4` — HEIC/HEIF → JPEG decoding, dynamically imported.
- `next@^16.3.4`, `react@^18.3.1`, `typescript@^7.0.2` (via devDependencies), `tailwindcss@^3.4.4`.
- Test deps: `@playwright/test@^1.62.1`, `vitest@^4.1.11`, `@vitest/coverage-v8@^4.1.11`.

**Missing but needed for future phases:**
- `pdfjs-dist` — required to rasterize/parse *existing* PDFs (PDF Compressor, Merge, Split,
  PDF→JPG all need this; `pdf-lib` alone cannot render PDF pages to canvas). **Recommended**:
  it is the only actively-maintained, license-clean (Apache-2.0), free client-side PDF
  rendering library and is Mozilla-maintained — re-validate with `npm audit` at actual
  install time in the phase that needs it. Not installed in this phase.
- `jszip` — would be needed if Split PDF or PDF→JPG need "download all as ZIP"; defer until
  that phase.
- No magic-byte file validation library currently used or needed (validation described in
  §6 can be hand-rolled from `ArrayBuffer` prefix checks, no dependency required).

## 4. Processing engine capability inventory

Two parallel implementations exist (confirmed in repo memory + this pass):

**`src/processing/processingEngine.ts`** (Next.js app, the production path) exports:
`canvasToJpeg`, `validateImageFile`, `compressToTarget`, `getSizeState`,
`compressToPdfTarget`, `decodeHeic`, `processImage`, `processImageToPdf`,
`applyBrightnessContrast`, `applySignatureCleanup`, `getRotatedDrawRect`,
`fillOpaqueBackground`, `processImageInWorker` (stub — calls `processImage` directly, **no
real Web Worker** in the Next.js app today).

**`src/processing/processingEngine.js`** (legacy Vite SPA, `src/DocumentResizer.jsx`) has a
real Web Worker (`src/processing/image.worker.js`, OffscreenCanvas-based) but no HEIC
decoding, no PDF support, no EXIF correction. Only reachable via the legacy SPA entry point,
not the deployed Next.js site.

**Gaps relative to the master spec:**
- No PDF parsing (`pdfjs-dist`), so no page rendering, merge, split, or PDF→JPG capability
  exists yet.
- No true Web Worker in the Next.js app — all current image processing runs on the main
  thread. Confirmed decision (from user, recorded in session plan): build a **new** dedicated
  worker for PDF processing when that phase starts.
- No multi-file upload support anywhere — `SingleDocumentTool.tsx` (the shared UI shell used
  by all 4 existing tool pages) is hard-wired to one file at a time with crop/rotate/
  brightness/contrast controls. Confirmed decision: build a **new**, separate tool shell
  component for PDF Compressor/Merge/Split rather than force-fitting `SingleDocumentTool`.

## 5. SEO / metadata pattern (to replicate for new tool pages)

Each existing tool page (e.g. `src/app/tools/resize-image-to-kb/page.tsx`) follows:
- `export const metadata: Metadata = { title, description, keywords, alternates: { canonical }, openGraph }`
- Inline JSON-LD schemas rendered via `<script type="application/ld+json">`:
  `WebApplication` (name/description/url/applicationCategory/offers), `BreadcrumbList`
  (Home > Tools > This tool), `FAQPage` (from a local `faqItems` array).
- `src/lib/schema-helpers.ts` additionally provides `getHowToSchema()` / `TUTORIAL_GUIDES`,
  currently only wired into `/guides/*`, not tool pages — could be reused for tool
  "How to use" sections in later phases.
- Global metadata/analytics/nav wiring lives in `src/app/layout.tsx` (site-wide `<head>`
  metadata, `GoogleAnalytics`, `GoogleAdsense`, `Navbar`, `Footer`).
- `Navbar.tsx` has no dedicated "PDF Tools" dropdown yet — all tools are currently reached via
  the `/tools` hub page listing.
- `GoogleAnalytics.tsx` only fires `page_view` today (with bot/crawler filtering); no custom
  event tracking (`tool_view`, `processing_started`, etc.) exists yet — will need adding
  alongside new tools per master spec §29.

## 6. Security / validation baseline

- Current file validation (`validateImageFile` in processingEngine.ts) checks **MIME type
  and size only** — no magic-byte/file-signature validation exists anywhere in the codebase
  today (confirmed via grep). `src/data/rejectionReasons.ts` mentions magic-byte detection
  only in user-facing copy about exam portals, not as implemented validation logic.
- The CSP in `src/data/hostRules.js` (formerly `public/_headers`) is `Content-Security-Policy-Report-Only` (not enforced), scoped to
  `'self'` + Google Analytics/AdSense/web3forms domains. **No `worker-src` or `blob:`
  directive exists yet** — will need adding before shipping a real Web Worker or blob-based
  downloads in Phase 1, and re-verified for zero console violations before ever switching to
  enforcing mode.
- Other headers already present: `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`,
  `Strict-Transport-Security`, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy`.

## 7. Testing setup

- **Playwright** (`playwright.config.js`): 4 projects — Mobile Chrome (Pixel 7), Mobile
  Safari (iPhone 12), Desktop Chrome, Desktop Safari. `webServer` runs
  `npm run build && npm run start` automatically (first run ~2 min). Base URL
  `http://127.0.0.1:3000`. Test dir `./e2e`, 30s per-test timeout, screenshots/traces on
  failure only.
- **E2E baseline run result (this session, 2026-09-24, unmodified `main`):**
  384 tests total across 4 projects, run against a real production build (`next build && next start`).
  **117 failed, 384 total** (per `test-results/.last-run.json`), remainder passed/skipped.
  All confirmed unrelated to this Phase 0 work (no code was changed before this run).
  - **Environment gotcha found and fixed during this run:** a stray `next dev` server from
    an earlier session was already listening on port 3000. Since
    `playwright.config.js` sets `reuseExistingServer: !process.env.CI`, Playwright silently
    reused that dev server instead of building/starting a fresh production server on the
    first attempt, which showed the Next.js dev-mode indicator/issues overlay and inflated
    some failures with dev-only artifacts. **Fixed by killing the stray process
    (`Stop-Process` on the PID bound to port 3000) and re-running** — the second run
    (numbers above) is against a genuine `next start` production server, confirmed via
    minified production React error codes (e.g. "React error #418") instead of dev-mode
    verbose hydration warnings. **Lesson for future phases: always verify port 3000 is free
    (`Get-NetTCPConnection -LocalPort 3000 -State Listen`) before trusting an e2e baseline.**
  - Representative recurring failures, repeated per browser project:
  - `e2e/document-resizer.spec.js` — several tests target legacy-SPA-only routes/markup
    (e.g. `/resizer/ssc-cgl-signature/`, `.info-brand-logo`, "Privacy choices" button,
    offline service-worker reload) that don't exist on the deployed Next.js app; these test
    the old Vite SPA shell, not `src/app/**`.
  - `e2e/home.spec.js` — copy/locator drift (`"One Snap, Exact KB"` vs current
    `"One Snap,Exact KB!"`; `text=Guides` matches 3 elements now; "Popular Exams" heading
    text changed) — pre-existing content/locator mismatches, not related to PDF tooling.
  - `e2e/mobile-devices.spec.js` — a "no console errors across all routes" check trips on
    pre-existing dev-mode hydration mismatches on some pages (e.g. `/guides`, `/search`,
    `/features` — some of these paths don't even exist as routes, e.g. `/search`,
    `/features` return 404 which is itself likely a pre-existing test/data bug, not a
    regression).
  - `e2e/new-routes.spec.js:191` "All routes respond successfully" fails against at least
    one route returning non-OK — needs its route list cross-checked against the current
    sitemap in a future cleanup, not a Phase-0 concern.
  - This matches repo memory's existing note that `e2e/home.spec.js` and
    `e2e/responsive-accessibility.spec.js` have known pre-existing flaky/broken tests
    "confirmed via `git stash` to fail identically on unmodified main."
  - **Takeaway:** the e2e suite already has a non-trivial pre-existing failure baseline
    unrelated to any PDF-tools work. Any future phase's Playwright additions must be
    evaluated against *this* baseline, not assumed to be 100% green beforehand.
- **Unit tests** (`vitest run src`): 10 files, 113 tests, all passing. Covers
  `processingEngine` compression/resize logic, `translations`/`routes`/`presets`/`guides`
  data, and `ProcessingWorkflow`/`ImageCropper`/`GoogleAnalytics`/`ComparisonSlider`
  component logic.
- **No dedicated fixtures directory** — e2e tests generate fixtures in-memory (e.g.
  `fixtureSvg()` in `document-resizer.spec.js`) or reuse `public/kbsnap-social.png`. The
  master spec's fixture requirements (valid/invalid/corrupted/encrypted PDFs, HEIC, etc.)
  will require creating a new `e2e/fixtures/` (or similar) directory starting in Phase 1.
- Key test conventions (from `e2e/tools-pages.spec.js`): `data-testid="tool-file-input"`,
  `data-testid="tool-result"`, `aria-pressed` on quick-target buttons, JSON-LD `@type`
  assertions for `WebApplication`/`BreadcrumbList`/`FAQPage`.

## 8. Design system

- Tokens in `src/styles/designTokens.js` + `tailwind.config.js`: primary `#2a4b8d`, secondary
  `#1ab0b8`, accent `#e85a38`; custom breakpoints `mobile:430px`, `tablet:520px`,
  `desktop:760px`, `wide:1024px`, `ultrawide:1280px`; font families DM Sans / Space Grotesk /
  Fira Code.
- Reusable component candidates for new PDF tools: `PassFailSeal.tsx` (result badge),
  `PresetPicker.jsx`, `StepCard.tsx`, `Breadcrumb.tsx`. `SingleDocumentTool.tsx` and
  `ProcessingWorkflow.tsx` are the two existing "tool shell" patterns but neither fits
  multi-file PDF workflows as-is (see §4).

## 9. Environment variables (`.env.example`)

`SITE_URL`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_ADSENSE_CLIENT`,
`VITE_CMP_SCRIPT_URL`, `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_SLOT`, `ADSENSE_PUBLISHER_ID`,
`ADSENSE_SELLER_ID`, `WEB3FORMS_ACCESS_KEY`. None of these need new entries for Phase 0;
future phases adding new analytics events don't require new env vars (reuse
`NEXT_PUBLIC_GA_MEASUREMENT_ID`).

## 10. Risks & recommended integration points for future phases

- **Biggest architectural gap:** no PDF-parsing capability and no multi-file UI shell exist
  yet — both are prerequisites for PDF Compressor (Phase 1) and everything after it. Both
  were already discussed and approved in principle (new dependency `pdfjs-dist`, new Web
  Worker, new tool shell component) but deliberately **not implemented in this phase**.
- **Sitemap maintenance is manual** — every new tool route must be added to the
  `staticRoutes` array in `src/app/sitemap.ts` by hand; there's no risk of missing it as
  long as this is remembered per phase.
- **CSP is report-only and lacks `worker-src`/`blob:`** — must be extended before a Web
  Worker + blob-download-based tool ships, and re-checked for console violations.
- **E2E suite already has pre-existing failures** unrelated to PDF tooling (see §7) — do not
  waste future-phase time trying to fix these as "regressions"; treat only *new* failures
  introduced by PDF-tools work as blocking.
- **`jpg-to-pdf` canonicalization**: master spec explicitly forbids a duplicate
  `/tools/image-to-pdf` page; the existing single-image `/tools/jpg-to-pdf` will need an
  in-place upgrade to multi-image in a future phase, which is a higher-risk change since it's
  an already-indexed, already-live URL (must preserve existing single-image behavior/tests
  while adding multi-image support, or explicitly get sign-off to change its UX).
- **No fixtures directory** — Phase 1+ Playwright work should establish
  `e2e/fixtures/` (or similar) with committed valid/invalid/corrupted/encrypted test files
  per master spec §30, none of which exist today.

## 11. Explicitly out of scope for this phase

No dependencies were installed, no routes were added or changed, and no existing files were
modified besides the creation of this document. Phase 1 (PDF Compressor) requires its own
plan and approval before implementation begins, per the phased rollout the user confirmed.

## 12. Current quality safeguards (Phase B)

- **Cancel long jobs:** `ToolProgress` takes `onCancel`. Batch image tools (Image
  Compressor, format converters, Resize) stop after the current image. PDF to JPG stops
  between pages and keeps the pages it already converted. Compress PDF aborts through an
  `AbortSignal`, using `src/lib/cancel.ts` (`throwIfCancelled`, `raceCancel`). Cancellation
  fires `processing_cancelled`; it is not counted as a failure.
- **Compress PDF legibility:** `src/lib/pdfLegibility.ts` warns when the target leaves less
  than about 25 KB per page (caution) or 12 KB per page (risky).
- **Transparency to JPG:** `src/processing/transparency.ts` and `TransparencyNotice` warn
  before transparent PNG/WebP images are flattened to JPG.
- **Organize PDF:** cards can be dragged with a mouse, or moved on touch screens with the
  grip handle (`dropIndexForPoint`). The arrow buttons still work.
- **Analytics:** `trackEvent` adds `tool_name` to funnel events. It also adds
  `duration_bucket`, `error_category` and `batch_or_single` where relevant. File names and
  contents are never sent. Sentry events are scrubbed (`src/lib/sentryPrivacy.ts`).
- **E2E coverage:** `e2e/quality-safeguards.spec.js`.

## 13. Editor and preview additions (Phase C)

- **Mirror:** `ImageCropper` shows a Mirror button when given `onMirror` (KB resizer, PAN
  photo, name/date photo and passport maker; not the signature tool). The engine flips the
  output with `mirror` in `ProcessImageOptions`; `mirrorCrop` keeps the crop on the region
  shown on screen. Reset turns Mirror off.
- **Watermark preview:** the preview can show any added file and any page of a PDF
  (file picker plus Previous/Next page). It still renders one canvas at a time.
- **Keyboard focus on uploads:** upload inputs are visually hidden, so `globals.css` outlines
  the wrapping label or the `.upload-zone` label when the input has keyboard focus. Space or
  Enter opens the file picker. The watermark logo input is reached through its button only.
- **Deferred:** background removal needs a licensing, privacy and quality review of an
  on-device model before it ships.
- **E2E coverage:** `e2e/editor-and-preview.spec.js`.

## 14. Reliability and SEO fixes (Phase D)

- **CSP reports:** the report-only policy now names `report-uri /api/csp-report` and
  `report-to csp-endpoint` (`Reporting-Endpoints` header), which also stops Safari's console
  warning on every page. `src/app/api/csp-report/route.ts` logs each distinct violation once
  per instance as directive, blocked origin and page path only (`src/lib/cspReport.ts`). Switch
  the header to enforcing once those logs stay quiet.
- **Breadcrumbs:** tool pages show Home / Tools / page, matching their `BreadcrumbList` data.
- **Home hero:** the task grid ends with "See all tools", so it fills both the 2- and 4-column
  layouts.
- **Watermark memory warning:** `HeavyJobNotice` counts the photos (PDFs are stamped without
  redrawing pages).
- **Reduced motion:** smooth page scrolling is turned off under `prefers-reduced-motion: reduce`.
- **E2E:** `e2e/site-reliability.spec.js`. Stale expectations were updated: the phone action
  check accepts the real button when it already fits on screen (the sticky bar then hides),
  the signature preset is "Small signature", and offline DNS preconnect errors are ignored.
