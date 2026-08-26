# Document Resizer

A mobile-first, 100% client-side tool that crops and compresses candidate photos and
signatures to match the exact pixel and file-size specs required by Indian government
exam portals — SSC CGL, SSC GD/CHSL/MTS, UPSC IAS, NTA JEE Main, NTA NEET UG, and
IBPS/SBI Bank PO.

All image processing (cropping, binary-search JPEG compression to hit a target KB
range) runs in the browser via the Canvas API. No file is ever uploaded to a server.

## Presets included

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

## Run locally

```bash
npm install
npm run dev
```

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
- Privacy-choice banner and opt-in advertising boundary; no ad unit loads without explicit configuration and consent.

## Next implementation slices

- Longer exam-specific SEO content per route
- Production consent-management and advertising integration
- Production CMP integration and final deployment headers review

Exam dimensions and file-size limits can change between notifications. Users should verify
the selected requirement against the current official examination notice before uploading.
