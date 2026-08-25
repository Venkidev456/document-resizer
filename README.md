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

## Build for production

```bash
npm run build
```

Outputs a static `dist/` folder — deploy it to any static host (Cloudflare Pages,
Vercel, Netlify, GitHub Pages) at zero server cost, since all processing happens
client-side.

## Not yet implemented

- Live pinch-to-zoom (currently a zoom slider)
- Web Worker offload for very large source images
- Programmatic SEO landing pages per exam/document route
- Offline/PWA service worker caching
