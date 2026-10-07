# Passport Size Photo Maker: inventory and improvement pass

Page: `/tools/passport-size-photo-maker`
Date captured: 2026-10-07
Scope: Step 1 of the UX/UI plan (inventory), followed by the first set of P1 changes. The URL, title,
H1, intro, existing presets, sizes, options and outputs are unchanged.

## 1. Inventory: what was on the page before this pass

**Route and content.** The page is the `passport-size-photo-maker` entry in `src/data/landingPages.ts`,
rendered by `src/app/tools/[slug]/page.tsx` → `src/components/ToolLandingPage.tsx`, with the tool
in `src/components/PassportPhotoTool.tsx` and the size/sheet maths in `src/processing/passportPhoto.ts`.

| Item | Value |
|---|---|
| Title | Passport Size Photo Maker Online Free — Print Sheet \| KbSnap |
| H1 | Passport Size Photo Maker Online |
| Sections | Intro, tool, tool note (no background removal), "Common passport-size photo sizes", 3-part guide (~400 words), size table (px at 300 DPI, copies per A4 / 4×6), 4 steps, tips, 6 FAQs, related tools, related guides |
| Structured data | `WebApplication` (free, INR 0), `BreadcrumbList`, `FAQPage` (built from the visible FAQ) |
| Theme | Light only. The site has no dark mode (no `dark:` classes or `prefers-color-scheme` rules), so there is nothing to check in dark mode yet |

**Controls and outputs (all kept).**

| Area | What exists |
|---|---|
| Upload | Drop zone / file picker (JPG, PNG, WebP, HEIC → decoded in the browser); 20 MB limit; plain-language errors for empty, non-image and unreadable files |
| Presets | 35×45 mm (passport size), 51×51 mm (2×2 inch), 25×35 mm (stamp size), 30×40 mm, custom size in mm (10–100 × 10–150) |
| Crop | `ImageCropper`: fixed-aspect frame, drag, pinch zoom, zoom slider (100–300%), Reset, Rotate (90° clockwise), rule-of-thirds grid |
| Adjust | Brightness slider |
| Digital photo | 300 DPI pixel size, KB chips 50 / 100 / 200, "Create photo", pass/fail seal, dimensions, KB, before/after preview, Download JPG, next steps |
| Print sheet | A4 or 4×6 inch, copies (fill or 1/2/4/6/8), light cutting guides, Sheet JPG and Sheet PDF (pdf-lib loaded on demand) |
| Other | Start over, "Processing stays in this browser" note, GA4 events without photo data |

**Libraries.** React/Next, `lucide-react` icons, `pdf-lib` (dynamic import for the PDF sheet only),
the shared image engine in `src/processing/processingEngine.ts` (canvas + KB binary search) and
`heic2any` for HEIC (loaded only for HEIC files). No face-detection or background model is loaded.

**Missing compared with the plan.** Face-position guides, rotate left, nudge controls, live crop
preview, step indicator, camera capture button, tips before upload, small-photo warning, custom
units (cm/inch), 20 KB and custom KB targets, result checklist, Web Share, print-sheet preview,
12 copies, sticky phone action bar.

## 2. Changed in this pass (P1, client-side only)

- Step indicator ("Step 2 of 4": Size, Photo, Position, Download). Finished steps can be tapped to
  go back to that part of the tool without losing work. Progress is announced with `aria-live`.
- Upload: "Take a photo" button (`capture="user"`) next to the existing gallery/drop zone, plus a
  tips card (plain light background, face straight, even light, no glare, no portrait/HDR, no filters).
- Position: face guides (crown, eyes and chin lines, plus a face oval) at 60% opacity with a legend.
  A "Show face guides" checkbox hides them. Also added Rotate left, four nudge buttons (keyboard and
  screen-reader labelled), a live mini preview, and a warning when the photo is small for the chosen size.
- Size: custom size in mm, cm or inch, with a range message.
- Digital photo: 20 KB and Custom KB targets were added, and 50/100/200 KB are still there. They use
  the existing compress logic. There is also a link to Resize image to KB.
- Result: print size (mm and DPI) on the result card, plus Share / Save to Files (Web Share API, only
  where supported). A checklist labelled "Guidance only. Always check your form's rules." covers size,
  resolution, head position ("Check yourself"), brightness (mean luminance), file size and background
  (a tip only). It never says "accepted" or "approved".
- Print sheet: a scaled live preview of the layout, and 12 copies when they fit (A4).
- Phones: the shared sticky `MobileActionBar` shows "Create photo" while the real button is off-screen.
  It hides itself when a bottom anchor ad shows, and pads for `env(safe-area-inset-bottom)`.
- Page copy: the tips heading changed from "Tips for an accepted passport photo" to "Tips for a clear
  passport photo" (section 8: no acceptance promises). Related links now include Resize image to KB
  and Image compressor.

Every change is additive and the work stays in the browser; the network shows no upload.
`e2e/photo-tools.spec.js` covers the new flow.

## 3. Not done yet (needs verification or a later phase)

- **Document-named presets** ("Indian passport", "Visa", "PAN", "Exam") and "last verified" dates were
  **not** added. No official notice was checked in this pass, and the plan says to list only verified
  presets. The current presets are generic physical sizes. Note that the plan's "India 51×51 mm"
  comes from third-party tools and conflicts with the 35×45 mm size the page uses today, so check it
  against the official Passport Seva notice before adding it.
- DPI choice (300 vs 600). Output stays at 300 DPI because the print-sheet maths assumes it.
- Pixel units for custom size, double-tap to fit, before/after thumbnail on the sheet, undo/redo.
- P2 (face detection, auto-centre, head-size/eye-line checks) and P3 (background tools): these need
  lazy-loaded in-browser models and low-end Android testing.
- Manual QA on real devices (low-end Android, Samsung Internet, iPhone Safari), one physical print
  test, and Lighthouse runs.
