# KbSnap.in

**One Snap, Exact KB!**

A mobile-first, 100% client-side tool that crops and compresses candidate photos and
signatures to match the exact pixel and file-size specs required by Indian government
exam portals — SSC CGL, SSC GD/CHSL/MTS, UPSC IAS, NTA JEE Main, NTA NEET UG, and
IBPS/SBI Bank PO.

All image processing (cropping, binary-search JPEG compression to hit a target KB
range) runs in the browser via the Canvas API. No file is ever uploaded to a server.

## UI architecture  

- **Categorized, searchable exam picker** (`src/components/PresetPicker.jsx`) — replaces
  the old plain `<select>` with a combobox that groups all 85 presets by category
  (Central Exams, State PSCs, Banking, Police, Judiciary, Admission & Others) and filters
  by exam name, authority, or document as you type. Includes a "can't find your exam"
  fallback link.
- **Document-type toggle** (`src/components/DocTypeToggle.jsx`) — once an exam is picked,
  switch between its Photo / Signature / Left Thumb Impression variants without
  re-searching.
- **Custom Specification preset** (`custom-spec`) — editable width/height/min-KB/max-KB
  inputs for any exam not in the catalog yet.
- **Adjustments panel** — brightness and contrast sliders, plus a signature-cleanup
  threshold slider (default 235) that washes grey paper-shadow pixels to white and
  darkens ink strokes, available for signature documents.
- **Stamp overlay control** — for UPSC-style photos, choose "Both name & date", "Name
  only", "Date only", or no overlay before processing.
- **Before/after comparison slider** (`src/components/ComparisonSlider.jsx`) — a
  draggable divider comparing the original crop against the final processed image on
  the result screen.

Not implemented from the original architecture brief (documented as explicitly
descoped): a Zustand global store, WASM/Rust HEIC decoding, and arrow-key ARIA listbox
navigation (the combobox is fully usable via mouse, touch, and Tab/Enter keyboard
navigation, but does not implement Up/Down arrow-key roaming).

## Presets included

The catalog covers **85 presets across 36 exams plus a Custom Specification preset**
(`src/data/presets.js`). The original 13 presets below were individually verified
against primary notifications:

| Exam | Document | Pixels | Size |
|---|---|---|---|
| SSC CGL 2026 | Signature | 708×236 | 10–20 KB |
| SSC GD / CHSL / MTS | Passport Photo | 413×531 | 20–50 KB |
| SSC GD / CHSL / MTS | Signature | 708×236 | 10–20 KB |
| UPSC IAS / Civil Services | Photograph (+ name/DOP slate) | 350×350 | 20–100 KB |
| UPSC IAS / Civil Services | Signature | 413×177 | 10–50 KB |
| NTA JEE Main 2026 | Passport Photo | 413×531 | 10–200 KB |
| NTA NEET UG 2026 | Postcard Photo | 1200×1800 | 10–200 KB |
| IBPS / SBI Bank PO | Passport Photo | 200×230 | 20–50 KB |
| IBPS / SBI Bank PO | Signature / Left Thumb | 140×60 | 10–20 KB |
| SSC CHSL | Passport Photo | 413×531 | 20–50 KB |
| SSC CHSL | Signature | 708×236 | 10–20 KB |
| SSC MTS | Passport Photo | 413×531 | 20–50 KB |
| SSC MTS | Signature | 708×236 | 10–20 KB |

An additional 35 exams (71 presets) were added covering Central Exams, Banking, Judiciary,
State PSCs, Police, and Admission categories — UPSC NDA/CAPF, SSC Stenographer/Selection
Post, CTET, India Post GDS, RRB ALP/NTPC/Group D, RPF Constable/SI, Armed Forces Agniveer
(Army/Navy/Air Force), AIBE, GATE, UGC NET, SBI Clerk/PO, RBI Assistant, LIC AAO/ADO,
NABARD, DSSSB, WBPSC, UPPSC, BPSC, RPSC, TNPSC, MPPSC, Delhi Judicial Services,
Maharashtra/UP/Delhi/Kerala Police, CRPF, and Polytechnic Admissions. These are marked as
**starting presets pending verification** (each has a `sourceLabel`/`sourceUrl` pointing to
the official portal) — confirm exact values against the current notification before relying
on them for a real submission.

A final **Custom Specification** preset (`custom-spec`) lets you type your own width,
height, min-KB, and max-KB values for any exam not in the catalog yet.

## Run locally 

```bash
npm install
npm run dev
```

If an existing Vite process shows an invalid-hook-call error after dependency changes,
stop that process and restart with `npm run dev -- --force`. The Vite configuration
deduplicates React and ReactDOM and forces a fresh dependency optimization.

## Run browser tests

```bash
npm run test:e2e
```

## Build for production

```bash
npm run build
```

Outputs a static `dist/` folder — deploy it to any static host (Cloudflare Pages,
Vercel, Netlify, GitHub Pages) at zero server cost, since all processing happens
client-side.

Set `SITE_URL` when building for a deployed domain so generated canonical URLs and the
sitemap use the correct host. Optional advertising remains disabled until both AdSense
variables are configured and a visitor accepts optional services.

For the current Hostinger domain, build with `SITE_URL=https://kbsnap.in`. On PowerShell:

```powershell
$env:SITE_URL="https://kbsnap.in"; npm run build
```

Upload the contents of `dist/` to Hostinger's `public_html` directory. Keep the generated
`_redirects`, `_headers`, `manifest.webmanifest`, `sw.js`, `ads.txt`, `robots.txt`, and
`sitemap.xml` files at the site root. Configure both `kbsnap.in` and `www.kbsnap.in` to
redirect to one HTTPS canonical host, then submit `https://kbsnap.in/sitemap.xml` in
Google Search Console after DNS and SSL are active.

Before a monetized production build, provide `SITE_URL`, `VITE_CMP_SCRIPT_URL`,
`ADSENSE_PUBLISHER_ID`, and `ADSENSE_SELLER_ID`, then run `npm run verify:production-config`.
The command intentionally fails when real deployment values are missing. The generated
`ads.txt` line must match the exact seller information supplied by Google.

For Cloudflare Pages, deploy `dist/` and keep `public/_headers` and `public/_redirects`
in the published output. For another static host, reproduce the cache and security
headers from `public/_headers` in that host's configuration.

## Implemented foundation

- Shared preset data in `src/data/presets.js`, including format and verification guidance.
- Defensive JPEG compression in `src/processing/processingEngine.js` with explicit size validity.
- Upload validation for image MIME types and source files over 20 MB.
- Download protection when the generated file falls outside the selected byte range.
- Deep-link resizer routes such as `/resizer/ssc-cgl-signature/` with route-specific titles.
- Informational routes for about, privacy, terms, and contact content.
- Build-time route generation for resizer and informational pages, including sitemap and robots output.
- Playwright mobile browser coverage for deep links, upload, crop workspace, and processing.
- Worker-backed processing for larger source files, quarter-turn rotation, and drag-and-drop upload.
- Modern responsive workspace with mobile-first workflow steps, requirement metrics, and device-privacy status.
- Normalized crop coordinates emitted by the cropper and reused by the processing engine.
- Installable PWA manifest and service worker with offline app-shell fallback.
- Authority-domain source links, independent-tool disclosures, canonical URLs, and Open Graph metadata on generated pages.
- Search-intent keywords, crawl directives, breadcrumbs, related-tool links, and `ads.txt` scaffolding in production output.
- Privacy-choice banner and opt-in advertising boundary; no ad unit loads without explicit configuration and consent.
- Complete primary workflow translations for English, Hindi, Marathi, Bengali, Tamil, Telugu, and Gujarati.
- KbSnap.in branding with the tagline “One Snap, Exact KB!” and a compact mobile-safe private-processing badge.
- Automated responsive checks for 360px mobile and 1440px desktop viewports.
- Conditional install prompt using the browser's native PWA install event.
- Automated offline app-shell reload coverage after service-worker control.
- KbSnap.in logos included in the interactive tool, PWA metadata, social preview, and every generated static route.
- Keyboard-accessible upload target, ARIA processing state, live result status, and iOS PWA metadata.
- Consistent internal footer navigation across tool and informational pages.

## Next implementation slices

- Increase automated source coverage beyond the current 51% baseline, especially for gesture UI.
- Verify each preset against its current official exam notification PDF before publishing it as current guidance.
- Production CMP integration and final deployment headers review

Exam dimensions and file-size limits can change between notifications. Users should verify
the selected requirement against the current official examination notice before uploading.

Physical camera, installation, and offline checks still need to be performed on representative
Android and iOS devices before a public launch.

## Google AdSense readiness

The code supports an optional, consent-gated ad slot, but this does not mean Google AdSense
has approved the site. Ads remain disabled until `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_SLOT`,
and explicit visitor consent are present. A live deployment still needs a valid publisher
account, an approved consent-management platform where required, accurate privacy disclosures,
and Google's review of the completed site and content.

After approval, replace the generated `ads.txt` placeholder with the exact authorized seller
entry supplied by Google. Do not invent an `ads.txt` publisher value.
