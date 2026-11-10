# KbSnap.in 

**One Snap, Exact KB!**

Free, browser-only image and PDF tools for Indian exam and government application forms —
resize photos and signatures to exact pixels and KB limits, add name and date, compress
images and PDFs, and convert JPG to PDF. Files are processed on the visitor's device and
never uploaded.

## Stack 

- Next.js 16 (App Router, Turbopack), React 18, TypeScript, Tailwind CSS
- `pdf-lib` / `pdfjs-dist` for PDFs, `heic2any` for iPhone photos
- `@jsquash/jpeg` (MozJPEG WASM, lazy-loaded, canvas fallback) for smaller JPEGs
- `fflate` for in-browser ZIP downloads
- `utif2` for TIFF decoding, `gifuct-js` / `gifenc` for GIF decoding and encoding (all run in Web Workers)

## Project layout

| Path | Purpose |
|---|---|
| `src/app/` | Routes: `/tools/*`, `/resize/[examId]`, `/exams/[category]`, `/guides/*`, sitemap, robots |
| `src/components/` | Tool UIs (`SingleDocumentTool`, `ImageCompressorTool`, `PdfCompressorTool`, …) and layout |
| `src/processing/` | Client-side engines: resize/compress, MozJPEG encoder, PDF build/compress, overlays |
| `src/data/` | Exam specs, landing pages (`landingPages.ts`), tool menu (`toolCatalog.ts`), guides, redirects |
| `e2e/` | Playwright specs (Mobile/Desktop Chrome and Safari) |

## Develop

```bash
npm install
npm run dev
```

## Test

```bash
npm test          # Vitest unit tests (src/**)
npm run test:e2e  # Playwright — builds and starts the production server on port 3000
```

If something is already listening on port 3000, Playwright reuses it. Stop stray dev
servers first so the tests run against a production build.

## Build and deploy

```bash
npm run build
```

Deployed on Vercel (Next.js preset, no `vercel.json`). The canonical host is
`https://www.kbsnap.in` (`src/lib/site.ts`). The apex → `www` 301 and the security headers
(HSTS, report-only CSP, etc.) are defined in `src/data/hostRules.js` and wired up in
`next.config.js`, so they don't depend on host-specific files.

Environment variables:

- `NEXT_PUBLIC_GA_MEASUREMENT_ID` — Google Analytics 4 (optional)
- `NEXT_PUBLIC_ADSENSE_CLIENT` — AdSense publisher ID

## Adding a tool

1. Processing logic in `src/processing/` with unit tests.
2. UI component in `src/components/`, reusing `tool-ui/ResultSummary`, `TrustBlock` and
   `src/lib/download.ts`.
3. A static page under `src/app/tools/<slug>/` or a data entry in `src/data/landingPages.ts`.
4. Register it in `src/data/toolCatalog.ts` (navbar + `/tools` hub), the footer, `sitemap.ts`
   (static pages only) and relevant related-link lists.
5. A Playwright spec that verifies output size/format and that no file bytes are uploaded.

Exam dimensions and KB limits change between notifications. Users should always confirm
the requirement in the current official notice.
