export interface GuideSource {
  title: string;
  url: string;
}

export interface Guide {
  slug: string;
  title: string;
  /** Short label for navigation lists. */
  shortTitle?: string;
  description: string;
  category: 'comparison' | 'form-rules' | 'technique' | 'guidance';
  /** /tools paths shown as "Tools for this guide"; noindexed tools are skipped. */
  relatedTools?: string[];
  /** ISO dates; `updated` defaults to CONTENT_UPDATED. */
  published?: string;
  updated?: string;
  /** Official documents the guide's requirements were checked against. */
  sources?: GuideSource[];
  content?: string;
}

export const GUIDES: Guide[] = [
  {
    slug: 'printed-passport-photo-vs-upload-photo',
    title: 'Printed Passport Photo vs Upload Photo: mm, Pixels & KB',
    shortTitle: 'Passport vs Upload Photo',
    description: 'A printed passport photo and an upload photo follow different rules. Learn how millimetres, pixels, DPI and KB relate, and how to turn one into the other.',
    category: 'comparison',
    relatedTools: ['/tools/passport-size-photo-maker', '/tools/resize-image-to-kb', '/tools/add-name-date-on-photo'],
    updated: '2026-11-07',
    content: `# Printed Passport Photo vs. Upload Photo: What's the Difference?

Many people assume the passport-size photo they had printed at a studio is also what an online form wants. It usually isn't. A printed passport photo is measured in **millimetres**; a photo upload is measured in **pixels and kilobytes (KB)**. Mixing up the two is one of the most common reasons an upload is rejected.

## The Short Version

| Feature | Printed passport photo | Online form upload |
|---|---|---|
| Measured in | Millimetres (e.g. 35×45 mm) | Pixels (e.g. 200×230 px) |
| What matters | Physical size on paper | Pixel width, height and file size |
| File size | Not relevant | Strict KB range (e.g. 20–50KB) |
| Format | Glossy/matte print | JPG/JPEG file |
| Checked by | A person looking at the print | Software on the website, often followed by a person |

## Millimetres, Pixels and DPI

DPI (dots per inch) links the two worlds. It tells a printer how many pixels to squeeze into one inch of paper. Photo labs print at about **300 DPI**, so a 35×45 mm photo needs about **413×531 pixels**:

- 35 mm ÷ 25.4 × 300 ≈ 413 px wide
- 45 mm ÷ 25.4 × 300 ≈ 531 px tall

Upload forms do not print anything, so for an upload **DPI does not matter at all** — only the pixel width, pixel height and file size do. A 200×230 px photo is the same file whether its metadata says 72 DPI or 300 DPI. If a form mentions DPI, it is usually just a hint about the expected pixel count; follow the pixel and KB numbers.

## Why a Studio Photo Often Fails Online

- **Too many pixels.** A phone photo is usually 3000–4000 pixels wide; a scanned studio print can be 1000+ pixels. Many upload forms want a small, exact size.
- **Too many kilobytes.** A 2–5 MB file is 50–100 times bigger than a typical 20–50KB limit.
- **Wrong shape.** The form may want a different aspect ratio than 35×45 mm. For example, a square 1:1 box or a 3:4 box. Stretching a photo to fit makes faces look wide or thin, so it must be **cropped**, not stretched.
- **Scan quality.** Scanning a print adds paper texture, glare and colour casts. A fresh digital photo against a plain wall is almost always better.

## Turning One Into the Other

**From a digital photo to an online upload:**

1. Take a front-facing photo in daylight against a plain light wall.
2. Open [Resize Image in KB](/tools/resize-image-to-kb) and enter the pixel size and KB limit from the form's upload instructions.
3. Crop so your face and the top of your shoulders fill the frame, then download and check the size shown.

**From a digital photo to prints:** use the [Passport Size Photo Maker](/tools/passport-size-photo-maker). It makes a 300 DPI photo (for example 413×531 px for 35×45 mm) and an A4 or 4×6 inch sheet you can print at any photo shop. Ask for "actual size" printing, not "fit to page".

## Things That Are the Same

Both kinds of photo usually expect a recent photo (often taken within the last 3–6 months), a neutral expression, both ears and eyebrows visible, no caps or dark glasses, even lighting and a plain light background. If a form also wants your name and the date of photo printed on it, see [Add Name & Date on Photo](/tools/add-name-date-on-photo).

## Always Check the Form's Instructions

Sizes differ from one website to another and can change over time, and even one organisation can use different rules on different forms. Treat any preset — including ours — as a starting point and confirm the pixel size, KB range and background colour in the upload instructions of the form you are filling in before you upload.
`,
  },
  {
    slug: 'photo-rejection-reasons',
    title: 'Photo Upload Rejected? 10 Common Reasons and How to Fix Each',
    shortTitle: 'Photo Rejection Reasons',
    description: 'Wrong pixel size, a file outside the KB range, HEIC instead of JPG, a sideways photo: 10 reasons upload forms reject photos and signatures, with a fix for each.',
    category: 'guidance',
    relatedTools: ['/tools/photo-size-checker', '/tools/resize-image-to-kb', '/tools/heic-to-jpg', '/tools/add-name-date-on-photo'],
    updated: '2026-11-07',
    content: `# Photo Upload Rejected? 10 Common Reasons and How to Fix Each

Most rejections come from a short list of predictable problems. Some are caught by the upload form the moment you upload; others are caught later by a person reviewing your submission, which is worse because you may not find out until much later. Work through this list before you submit.

## Problems the Upload Form Catches Immediately

1. **Wrong pixel size.** The form asks for, say, 200×230 pixels and the file is 413×531. Crop to the exact size, and crop rather than stretch — stretching makes faces look too wide or too thin.

2. **File size outside the KB range.** A 150KB file for a 20–50KB slot is rejected, and so is a 12KB file when the minimum is 20KB. Aim for the middle of the range, not the edge.

3. **Not a real JPG.** Renaming \`photo.png\` to \`photo.jpg\` does not change the format inside the file, and many upload forms check the contents. Re-save or convert the image instead.

4. **iPhone HEIC files.** iPhones save photos as HEIC by default, which many upload forms do not accept. Convert to JPG first — see [HEIC vs JPG on iPhone](/guides/heic-to-jpg-iphone-photo-uploads).

5. **Sideways or upside-down photo.** Phones store rotation as a tag that some websites ignore, so a photo that looks upright on your phone arrives sideways. Re-save it with a tool that applies the rotation to the pixels.

## Problems a Reviewer Catches Later

6. **Face too small, cut off or tilted.** Your face and the top of your shoulders should fill most of the frame, looking straight at the camera.

7. **Too dark, too bright or harsh shadows.** Take the photo in daylight facing a window, not under a ceiling light and not with the window behind you. See [Taking an ID-Style Photo at Home](/guides/live-photo-capture-guide).

8. **Background not plain.** Many forms ask for a plain white or light background. A patterned wall, a door frame or a visible room behind you is a common reason for rejection when a person reviews the photo.

9. **Glare on glasses, caps, dark glasses.** Remove anything that hides your eyes or forehead unless the form's instructions allow it.

10. **Old or wrong requirements.** Rules differ between websites and can change over time. A size copied from an old form, or from another website, can be out of date. Always check the current upload instructions.

## Signature Problems

- **Wrong ink colour.** Many forms specify black ink (some allow dark blue). Follow the wording in yours.
- **Signature too small in the box.** A tiny signature surrounded by empty paper is hard to read at 140×60 pixels. Crop close so the signature fills most of the box.
- **Faint or grey ink.** Light pressure or a scan in poor light makes the signature fade. Sign firmly and scan in daylight, then increase contrast if needed.
- **Signature in CAPITAL letters.** Some forms do not accept block-letter signatures. Use your normal running signature.
- **Wrong shape.** Signature boxes are wide rectangles. Squeezing a signature into a square, or a square scan into a wide box, distorts it.

## Before You Click Submit

- Open the downloaded file and check its pixel size and KB size.
- Look at it at 100% zoom: is your face sharp and is the signature readable?
- Compare every number with the form's current instructions, not a guide or preset.
- Keep the original photo so you can make a new copy if the website still refuses it.

KbSnap's tools crop to an exact pixel size, compress to a KB range, convert HEIC and fix rotation in your browser, and show the final size before you download — but the requirement you enter should always come from the form you are filling in.
`,
  },
  {
    slug: 'how-to-scan-signature',
    title: 'How to Scan a Signature Properly for Online Upload',
    shortTitle: 'Scan a Signature',
    description: 'Get your signature right: hardware tips, lighting, and best practices for scanning or photographing a signature for online forms.',
    category: 'technique',
    relatedTools: ['/tools/signature-resize', '/tools/photo-size-checker'],
    updated: '2026-11-07',
    content: `# How to Scan a Signature Properly for Online Upload

Signatures are often the hardest document to get right for an online upload — lighting, ink visibility, and cropping are all critical. Here's how to do it correctly.

## Hardware Options

| Method | Quality | Cost | Time |
|--------|---------|------|------|
| **Desktop Scanner** | Excellent | ₹4,000–15,000 | 1 min |
| **Smartphone Camera** | Good (with proper lighting) | Free (you already have one) | 1 min |
| **Photocopy / Cyber Café Scan** | Good | ₹5–20 per scan | 2 min |

### Recommended: Smartphone + Lighting

Most people have a smartphone but no scanner. If your phone's camera is decent (any modern iPhone or Android), you can get a valid signature with proper setup:

1. **Lighting:** Place your signature under a bright lamp or window (daylight). Shadows make signatures too light.
2. **Angle:** Hold the phone camera perpendicular (straight down), not at an angle.
3. **Background:** Use plain white paper; avoid yellowed or colored paper.
4. **Distance:** Fill the frame with just your signature and a small margin. Close-up is better than zoomed-out.

## Step-by-Step: Smartphone Scanning

1. **Write your signature** in black ink on white paper (or the ink colour the form asks for).
2. **Place under bright light** (lamp, window, or daylight).
3. **Open a scanning app** if available (iPhone: Notes → Scan Documents; Android: Google Drive → Scan), or use the normal camera.
4. **Align the phone** so the signature fills the viewfinder with a 1cm margin.
5. **Take the photo**, review for clarity and contrast.
6. **Crop and rotate** if needed so the signature is level and centered.
7. **Upload to kbsnap.in** with any adjustments (brightness, contrast, cleanup threshold).

## Common Smartphone Mistakes

- ❌ **Bad lighting (shadow on signature):** Signature appears too light, fails the upload form's contrast check → **Rejected**
- ❌ **Angle (phone held at 45°):** Signature appears skewed or distorted → **Rejected**
- ❌ **Too far away:** Signature is small in the frame; cropping to 400×200px loses detail → **Rejected**
- ❌ **Colored paper (cream, yellow):** The upload form's contrast check fails (expects a white background) → **Rejected**
- ❌ **Glare or reflection:** White areas blow out, signature details lost → **Rejected**

## Adjustments After Capture

Use kbsnap.in's adjustment sliders:
- **Brightness:** If signature is too light or dark.
- **Contrast:** If signature merges into the background.
- **Signature Cleanup Threshold:** Cleans up grey shadows from the paper and darkens faint ink (default 235, adjust down if too aggressive).

## Pro Tip: Use a Signature Reference

Some people sign differently every time. For an online upload:
1. Practice your signature 5–10 times on paper with the pen you normally sign with.
2. Pick the one that looks best and most professional.
3. Scan that one signature.
4. Use the same signature when you later sign paper documents for the same purpose (consistency matters for fraud prevention).
`,
  },
  {
    slug: 'live-photo-capture-guide',
    title: 'Take an ID-Style Photo at Home: Light, Background, Framing',
    shortTitle: 'Taking the Photo Yourself',
    description: 'Where to stand, which light to use, how far away the camera should be and how to frame your face, so a photo taken at home passes an upload check first time.',
    category: 'technique',
    relatedTools: ['/tools/resize-image-to-kb', '/tools/heic-to-jpg', '/tools/add-name-date-on-photo'],
    updated: '2026-11-07',
    content: `# Taking an ID-Style Photo at Home: Camera Settings and Lighting

Many people take the photo for an online form at home using a smartphone. Here's how to get it right on the first try, without a visit to a professional photo studio.

## Setup: Room & Background

1. **Location:** A room with consistent natural light (morning sunlight from a window).
2. **Background:** Smooth, plain white wall (or hang a white bedsheet if your wall is colored).
3. **Distance from wall:** 1–2 meters (avoid being too close to the wall, which creates shadows).
4. **Time of day:** Morning (7–10 AM) or afternoon (2–5 PM) for directional sunlight, NOT mid-day harsh light.

## Camera Settings

| Setting | Recommendation |
|---------|-----------------|
| **App** | Native Camera app (iPhone or Android) |
| **Mode** | Portrait or Standard (not night/low-light mode) |
| **Resolution** | Highest available (iPhone 12+: 12MP; Pixel 6: 50MP) |
| **Aspect Ratio** | Auto (let the phone handle it; kbsnap.in will crop to the shape your form needs) |
| **Zoom** | 1x (no zoom; keeps face sharp) |
| **HDR** | On (improves lighting balance) |
| **Flash** | Off (creates harsh shadows and washes out skin tone) |

## Lighting: The Golden Rule

Light should come **from above and in front** — mimic a professional studio setup:

1. **Position 1:** Stand near a window with sunlight coming from the side and slightly above (not directly behind you, which creates a silhouette).
2. **Position 2:** If indoors without good window light, place a bright desk lamp at chest height, angled slightly downward.
3. **Avoid:** Harsh overhead lights (create shadows under the eyes), backlighting (silhouette), or light from directly below (unflattering).

## Pose & Framing

- **Head position:** Look straight at the camera, chin parallel to the ground.
- **Expression:** Neutral (many forms ask for no smile; check the guidelines for yours).
- **Framing:** Face should take up 60–70% of the frame; margin of background all around.
- **Eyes:** Open and looking directly at the lens (not down or to the side).
- **Shoulders:** Both in the frame; not tilted.

## Taking the Shot

1. Use **Self-Timer or Voice Control** (not hand, which creates blur):
   - iPhone and Android: set the camera app's timer to 3 or 10 seconds.
   - Or ask someone else to take the photo from about 1 metre away.
2. Take **5–10 shots** (lighting and pose vary; pick the best).
3. Review each on your phone; delete unflattering ones.
4. **Transfer to computer** or **upload directly** to kbsnap.in.

## Common Mistakes

- ❌ **Harsh shadows (under eyes, behind head):** Caused by overhead light or backlighting → **Rejected**
- ❌ **Washed-out face (too bright):** Caused by direct sun in face or flash → **Rejected**
- ❌ **Dark face (too dim):** Caused by backlighting or dim room → **Rejected**
- ❌ **Face too small (far from camera):** Cropping to 275×354px loses face detail → **Rejected**
- ❌ **Tilted or off-center:** Camera held at an angle → **Rejected**
- ❌ **Expressions (smiling, frowning, eyes closed):** Check the form's rules; many require a neutral expression → **Rejected**

## Post-Processing (Before Upload)

Use kbsnap.in to fine-tune:
- **Brightness:** If face is too dark.
- **Contrast:** If face blends into background.
- **Crop:** The crop frame keeps the width-to-height shape you entered, so you can pan and zoom inside it without stretching your face.

## When to Retake

Retake the photo if:
- Your face is cut off or too small.
- You have harsh shadows on your face.
- The background is not plain/neutral.
- Your eyes are closed or you're blinking.
- You're unsure about the lighting — take another set.

A studio photo (usually ₹50–150 for a set) is a safe fallback, but not necessary if you follow the guide above.
`,
  },
  {
    slug: 'reduce-photo-size-in-kb-on-phone',
    title: 'Reduce Photo Size in KB on Your Phone (Android & iPhone)',
    shortTitle: 'Reduce Photo KB on Phone',
    description: 'A step-by-step way to shrink a phone photo to 20KB, 50KB or 100KB for an online form without making it blurry — and why the obvious shortcuts fail.',
    category: 'technique',
    relatedTools: ['/tools/resize-image-to-kb', '/tools/signature-resize', '/tools/image-compressor'],
    published: '2026-09-27',
    updated: '2026-11-07',
    content: `# How to Reduce Photo Size in KB on Your Phone

A photo from a modern phone is usually **2–6 MB** and **3000–4000 pixels** wide. Many online forms want something like **20–50KB** at a few hundred pixels. That is a 50–100× reduction, and how you do it decides whether the result looks sharp or blocky.

## Why File Size Depends on Two Things

The KB size of a JPG depends mainly on:

1. **Pixel dimensions** — a 4000×3000 photo has 12 million pixels; a 200×230 photo has 46 thousand. Fewer pixels means far fewer bytes.
2. **JPEG quality** — lower quality throws away fine detail to save bytes.

The right order is: **first set the exact pixel size the form asks for, then lower quality only as much as needed.** Doing it the other way round — squeezing a full-size photo down with very low quality — produces the blotchy, smudged faces that upload forms and reviewers reject.

## Step by Step

1. **Take a fresh photo.** Stand facing a plain light wall, about an arm's length from a window. Avoid night mode and zoom; both add noise that costs bytes.
2. **Find the exact requirement** in the form's upload instructions: width × height in pixels and the minimum–maximum KB. If the form only gives a maximum (for example "under 50KB"), aim for 60–90% of it.
3. **Open a resizer that works in your browser.** On [Resize Image in KB](/tools/resize-image-to-kb), pick the KB limit, enter the pixel size, and choose your photo. Nothing is uploaded, so it works for ID documents too.
4. **Crop, don't stretch.** Drag the frame so your face and the top of your shoulders fill it. Stretching a photo into a different shape makes faces look too wide or too thin.
5. **Download and check** the size and dimensions shown before you upload. A good result is inside the range with a small margin, not exactly on the limit.

For common targets, choose a limit from [Resize Image in KB](/tools/resize-image-to-kb). For document files, use [Compress PDF](/tools/compress-pdf) instead.

## Shortcuts That Usually Fail

- **Sending the photo to yourself on WhatsApp.** It shrinks the file but to an unpredictable size and shape, and often not below the limit.
- **Screenshotting the photo.** A screenshot adds your screen's resolution and status bar, and is usually a PNG — a different format.
- **Renaming the file extension.** Changing \`photo.png\` to \`photo.jpg\` does not convert it; many upload forms check the real format and reject it.
- **Using the phone's "Small" camera setting.** It lowers pixels but not to the exact size, and quality settings vary by phone.

## iPhone Notes

iPhones save photos as **HEIC** by default. Many upload forms accept only JPG/JPEG. Either convert first with [HEIC to JPG](/tools/heic-to-jpg), or use a resizer that reads HEIC directly (the KbSnap tools do). To avoid HEIC in future: Settings → Camera → Formats → **Most Compatible**.

## Android Notes

Some Android galleries show "Edit → Resize", but the result is a fixed percentage, not an exact pixel size, and it does not let you choose a KB limit. The camera app may also add a watermark ("Shot on…") — turn it off in camera settings before taking a photo for a form.

## If the Photo Still Won't Fit

- **Too big at the lowest sensible quality?** The pixel size is probably larger than required — check the form's instructions again. A plain background also helps a lot.
- **Too small (below the minimum KB)?** Rare, but it happens with very small pixel sizes. Increase the pixel size slightly, or for a signature use the [10–20KB signature preset](/tools/signature-resize?min=10&max=20), which keeps the file above the minimum.
- **Upload form still says "invalid"?** Read [Why Was My Photo Upload Rejected?](/guides/photo-rejection-reasons) for the other common causes.
`,
  },
  {
    slug: 'kb-pixels-dpi-explained',
    title: 'KB vs Pixels vs DPI: What Photo Upload Forms Check',
    shortTitle: 'KB vs Pixels vs DPI',
    description: 'Does 200 DPI change the KB? How many pixels is 3.5×4.5 cm? Which number does an upload form check? KB, pixels and DPI explained with worked examples.',
    category: 'guidance',
    relatedTools: ['/tools/resize-image-to-kb', '/tools/image-compressor'],
    published: '2026-09-27',
    updated: '2026-11-07',
    content: `# KB, Pixels and DPI Explained

Online forms describe photos with a mix of units — pixels, centimetres, KB and sometimes DPI. Understanding what each one means makes almost every upload problem easy to fix.

## Pixels: the Size of the Image

A digital image is a grid of coloured dots called pixels. "200×230 pixels" means 200 dots wide and 230 dots tall. This is the number most upload forms check first. If the form says the photo must be exactly 200×230, a 201×230 image can be rejected.

**Aspect ratio** is the shape: width divided by height. 200×230 is a slightly tall rectangle; 400×400 is a square; a signature box such as 140×60 is wide and short. If you resize a photo to a different shape without cropping, it gets stretched.

## KB: the Size of the File

KB (kilobytes) is how much storage the file takes. 1 KB = 1,024 bytes, and 1 MB = 1,024 KB. File size depends on the number of pixels, the JPEG quality, and how much detail the picture contains — a plain background compresses far better than a busy one.

Forms usually give a **range**, for example 20–50KB. Both ends matter: some upload forms reject files that are *too small* as well as too large, because a tiny file often means a blurry photo.

## DPI: Only for Printing

DPI (dots per inch) tells a printer how many pixels to fit into an inch of paper. It is stored as a note inside the file and **does not change the pixels or the KB**. A 200×230 image is the same upload at 72 DPI or 300 DPI.

When a form mentions DPI together with centimetres (for example "3.5 cm × 4.5 cm at 200 DPI"), it is really describing a pixel size:

- 3.5 cm ÷ 2.54 × 200 ≈ 276 px
- 4.5 cm ÷ 2.54 × 200 ≈ 354 px

So "3.5×4.5 cm at 200 DPI" ≈ **276×354 pixels**. Enter that pixel size in a resizer and ignore the DPI setting.

## Reading a Requirement Line

| Requirement text | What to do |
|---|---|
| "200×230 pixels, 20–50KB, JPG" | Crop to exactly 200×230, save as JPG between 20 and 50KB |
| "Photo size should not exceed 50KB" | Any sensible size under 50KB; aim for 30–45KB |
| "3.5 cm × 4.5 cm" (no pixels) | Use the photo shape 7:9; a common pixel size is 413×531 at 300 DPI |
| "Signature 140×60 px, 10–20KB" | Sign in black on white paper, crop wide, save between 10 and 20KB |
| "Resolution 200 DPI" | Usually a hint about pixel size — follow the pixel numbers if given |

## JPG, JPEG, PNG and HEIC

- **JPG and JPEG** are the same format with two spellings. Many upload forms require it.
- **PNG** is lossless and much larger for photos. Convert with [PNG to JPG](/tools/png-to-jpg) if the form wants JPG.
- **HEIC** is the iPhone default and is rarely accepted. Convert with [HEIC to JPG](/tools/heic-to-jpg).

Changing only the file extension does not change the format. Always re-save the image.

## PDFs Follow Similar Rules

Document uploads (certificates, ID proofs and other scanned papers) are often PDFs with a KB limit. A scanned page is mostly an image, so the same ideas apply: fewer pixels and lower image quality mean a smaller file. See [How to Compress a PDF for Online Forms and Uploads](/guides/compress-pdf-for-online-application).

## Quick Checklist

- Pixel width and height exactly as asked
- File size inside the KB range, with a small margin
- Correct format (usually JPG/JPEG)
- Correct shape — cropped, not stretched
- Plain background and sharp face

Sizes differ between forms and can change over time, so always take the numbers from the form's current instructions and type them into the tool.
`,
  },
  {
    slug: 'compress-pdf-for-online-application',
    title: 'How to Compress a PDF for Online Forms and Uploads',
    shortTitle: 'Compress PDF for Forms',
    description: 'Why scanned PDFs are so large, how to get them under 100KB, 200KB or 500KB, and how to keep the text readable when an upload form has a strict limit.',
    category: 'technique',
    relatedTools: ['/tools/compress-pdf', '/tools/split-pdf', '/tools/merge-pdf', '/tools/pdf-to-jpg'],
    published: '2026-09-27',
    updated: '2026-11-07',
    content: `# How to Compress a PDF for Online Forms and Uploads

Online forms often ask for certificates, ID proofs or other documents as a PDF under a limit like **100KB, 200KB or 500KB**. A phone scan of a single page can easily be 2–3 MB. Here is how to bring it down without making it unreadable.

## Why Your PDF Is So Big

There are two very different kinds of PDF:

1. **Digital PDFs** — downloaded from a website or app, or created from Word. The text is real text, which takes very little space. These are often already small; if not, the size usually comes from embedded images or fonts.
2. **Scanned PDFs** — made by a scanner app or by turning photos into a PDF. Every page is a big photo. This is why they are large, and why they compress well.

## Step by Step

1. **Start from the best source.** If you can download the official digital PDF, use it instead of scanning a printout.
2. **Remove what the form doesn't need.** Blank back pages, instructions pages and duplicates all cost bytes. Use [Split PDF](/tools/split-pdf) to keep only the pages you need.
3. **Compress to your limit.** Open [Compress PDF](/tools/compress-pdf), pick the limit the form demands, and check the final file size before you upload.
4. **Check the result.** Open the downloaded file and zoom into small print — reference numbers, dates and seals must still be readable.

## How KbSnap Compresses (and When Text Stays Selectable)

KbSnap first shrinks only the **images inside** the PDF and leaves the text untouched, so digital documents keep sharp, selectable text. If that is not enough to reach a very small limit, it converts each page into a compressed image and lowers the resolution step by step. The result tells you which method was used, and the file never leaves your device.

## How Many Pages Fit?

| Limit | Scanned pages that usually stay readable |
|---|---|
| 100KB | 1–2 clean pages |
| 200KB | 2–4 pages |
| 500KB | 5–10 pages |

These are rough guides for phone scans of black text on white paper. Coloured documents, photos and stamps need more space per page.

## Several Documents in One File

When a form has one slot for "all supporting documents", combine them with [Merge PDF](/tools/merge-pdf), which also accepts JPG photos of documents. Put the pages in the order the form lists them and set the size cap inside the tool before you download.

## When the Form Wants JPG, Not PDF

Some upload forms only accept images. Use [PDF to JPG](/tools/pdf-to-jpg) to turn each page into a JPG, with an optional KB limit per image.

## Scanning Tips That Save the Most Space

- Scan in daylight on a dark, plain surface so the page edges are clear.
- Crop to the paper edge — the desk around the page is wasted space.
- Use "document" or "black & white" mode in your scanner app for text-only pages.
- Avoid shadows from your phone; hold it parallel to the page.

See [How to Scan Documents With Your Phone](/guides/scan-documents-with-phone) for more.

## Common Mistakes

- Compressing a PDF again and again — each round reduces quality further. Always start from the original.
- Using password-protected PDFs — most upload forms cannot open them. Remove the password first in your PDF viewer.
- Uploading a PDF that is just under the limit but unreadable — the person reviewing it may still reject it.
`,
  },
  {
    slug: 'scan-documents-with-phone',
    title: 'How to Scan Documents With Your Phone for Online Forms',
    shortTitle: 'Scan Documents With Phone',
    description: 'Get clean, readable, small scans of certificates, ID cards and letters using only your phone — lighting, framing, cropping and file-size tips.',
    category: 'technique',
    relatedTools: ['/tools/jpg-to-pdf', '/tools/merge-pdf', '/tools/compress-pdf', '/tools/resize-image-to-kb'],
    published: '2026-09-27',
    updated: '2026-11-07',
    content: `# How to Scan Documents With Your Phone

You do not need a scanner to prepare documents for an online form. A phone camera and a few habits give scans that are sharp, readable and small enough for strict upload limits.

## 1. Set Up the Page

- **Light:** daylight near a window is best. Avoid the phone's flash — it creates a bright spot and glare on laminated cards.
- **Background:** place the paper on a plain, darker surface (a table or a sheet of dark paper) so the edges are easy to see and crop.
- **Flatness:** flatten folds. For a booklet, press it open with your hand outside the frame.

## 2. Take the Photo

- Hold the phone **parallel to the page**, directly above it. Tilting the phone makes the page look like a trapezium and blurs one side.
- Fill the frame with the page, leaving a small margin.
- Tap the screen on the text to focus. Hold still for a second after tapping.
- Turn off camera watermarks ("Shot on …") and date stamps.
- Take two or three shots and keep the sharpest.

Many phones have a built-in document scanner (in the camera, the Files app, Google Drive or Notes) that straightens the page automatically. These work well; save the result as JPG or PDF.

## 3. Crop and Straighten

Crop exactly to the edges of the paper. The desk around a page is wasted space and makes the file bigger. If the page is slightly tilted, most gallery editors can rotate by a few degrees.

## 4. Choose the Right Format

| The form asks for | Do this |
|---|---|
| A PDF under a KB limit | Make a PDF with [JPG to PDF](/tools/jpg-to-pdf) and set the maximum size in the tool before download. |
| Several pages in one PDF | Add all pages to JPG to PDF, or combine files with [Merge PDF](/tools/merge-pdf) |
| A JPG image | Compress with the [Image Compressor](/tools/image-compressor) or [Resize Image in KB](/tools/resize-image-to-kb) |
| Front and back of an ID card | Scan both sides separately; combine them only if the form asks for one file |

## 5. Check Before Uploading

Zoom into the smallest text on the final file: reference numbers, dates, certificate numbers and seals must be readable. If they are not, try a slightly larger KB limit (if the form allows it) or rescan in better light. A file that is under the limit but unreadable can still be rejected when someone reviews it.

## Special Cases

- **Laminated cards (ID cards, driving licence):** tilt the card slightly away from the window to remove glare, or take the photo in shade.
- **Stamps and signatures in colour:** keep colour mode on; black-and-white mode can make blue stamps disappear.
- **Handwritten declarations:** write in black ink on plain white paper, and scan it the same way as a signature — see [How to Scan a Signature](/guides/how-to-scan-signature).
- **Photographs of photos:** avoid them when a form asks for a photo of you. Take a fresh digital photo instead.

## Privacy

Documents contain personal details. Be careful with apps that upload files to a server for processing. KbSnap's tools run in your browser — files are processed on your phone and are not uploaded.
`,
  },
  {
    slug: 'heic-to-jpg-iphone-photo-uploads',
    title: 'iPhone Photos Rejected? HEIC vs JPG and How to Fix It',
    shortTitle: 'HEIC vs JPG on iPhone',
    description: 'Why some upload forms reject iPhone photos, how to convert HEIC to JPG in seconds, and the camera setting that stops the problem for good.',
    category: 'technique',
    relatedTools: ['/tools/heic-to-jpg', '/tools/resize-image-to-kb'],
    published: '2026-09-27',
    updated: '2026-11-07',
    content: `# iPhone Photos Rejected? HEIC vs JPG and How to Fix It

If you took your photo on an iPhone, the most common reason an upload fails is simple: the file is **HEIC**, not JPG.

## What Is HEIC?

HEIC (High Efficiency Image Container) is the default photo format on iPhones since iOS 11. It keeps photos about half the size of a JPG at the same quality, which saves storage. But many upload forms and websites — and older Windows computers — only accept **JPG/JPEG**.

Signs your file is HEIC:

- The file name ends in \`.heic\` or \`.heif\`.
- The upload form says "invalid file type" even though the photo looks normal.
- The file opens on your iPhone but not on a Windows PC.

## Convert HEIC to JPG

1. Open [HEIC to JPG](/tools/heic-to-jpg) in Safari on your iPhone (or on any computer).
2. Choose your photos — up to 20 at once.
3. Keep Quality at 90%, or switch to Max file size if the form has a KB limit — for a 50KB photo limit, [open the converter with 50KB selected](/tools/heic-to-jpg?size=50).
4. Download the JPG files.

The conversion happens on your phone; the photos are not uploaded anywhere.

## Stop iPhone From Saving HEIC

Go to **Settings → Camera → Formats → Most Compatible**. New photos will be saved as JPG. Photos you have already taken stay HEIC, so convert those.

## Other iPhone Pitfalls

- **Rotation.** iPhones store rotation as a tag instead of rotating the pixels. Some websites ignore the tag and show your photo sideways. Converting with a tool that applies the rotation (KbSnap does) fixes this.
- **Live Photos and Portrait mode.** Only a still frame is uploaded, but Portrait mode's blurred background can look unnatural in an ID photo. Use the normal Photo mode.
- **Front camera mirroring.** The selfie camera may mirror the image, which flips any text you are holding (for example a name slate). Turn off Settings → Camera → Mirror Front Camera, or use the rear camera with someone's help.
- **Size.** Even after converting to JPG, a 12-megapixel photo is 2–4 MB. You still need to resize it to the pixel size and KB range the form asks for — see [How to Reduce Photo Size in KB](/guides/reduce-photo-size-in-kb-on-phone).

## Why Not Just Rename the File?

Renaming \`IMG_1234.HEIC\` to \`IMG_1234.jpg\` does not change the format inside the file. Many upload forms read the file's actual contents, detect HEIC, and reject it — or accept it and then fail to display it to the person reviewing it. Always convert.
`,
  },
  {
    slug: 'add-name-and-date-on-photo',
    title: 'How to Add Name and Date on a Photo for Upload',
    shortTitle: 'Name & Date on Photo',
    description: 'When a form asks for your name and "date of photo" on the photograph, what it usually expects, how to add it neatly, and mistakes that lead to rejection.',
    category: 'guidance',
    relatedTools: ['/tools/add-name-date-on-photo', '/tools/resize-image-to-kb'],
    published: '2026-09-27',
    updated: '2026-11-07',
    content: `# How to Add Name and Date on a Photo for Upload

Some online forms ask for your **name** and the **date the photo was taken** to appear on the photograph itself. The aim is to make sure the photo is recent and belongs to you. The exact rules differ from form to form and can change over time, so treat this guide as practical advice and follow the form's instructions wherever they differ.

## What Is Usually Expected

- **Where:** a plain strip at the bottom of the photo, below your face. Your face must not be covered.
- **What:** your name as written in the form, and the date of photo in a numeric format such as DD/MM/YYYY.
- **How it looks:** dark text on a white or light strip, large enough to read at the small upload size.
- **When:** the date is the day the photo was taken — not the day you apply. Many forms also want the photo to be recent (for example taken within the last few months).

Some forms instead want the name and date **handwritten on a slate** or placard that you hold while being photographed, or **printed on a physical photo** you hand in on paper. Check which one your form describes.

## Adding It Digitally

1. Take a fresh photo against a plain light wall.
2. Open [Add Name & Date on Photo](/tools/add-name-date-on-photo) and enter the pixel size and KB limit from your form, or start from one of its presets.
3. Enter your name exactly as in the form and the date the photo was taken.
4. Choose **"strip below the photo"** so your face is not covered.
5. Crop, download, and check that the text is readable and the size is inside the KB range.

The tool makes the photo area slightly shorter so the final image is still the exact pixel size required, with the strip included.

## Common Mistakes

- **Using today's date instead of the photo date.** If you took the photo two weeks ago, use that date.
- **Text over the face or chin.** Reviewers may reject a photo where the text hides any part of the face.
- **Tiny or light text.** At 200 pixels wide, thin grey text becomes unreadable. Use bold, dark text.
- **Different name spelling.** Match the name in the form you are filling in, including initials.
- **Editing only one copy.** If you also need a printed photo for the same purpose, use the same photo with the same name and date.
- **Adding the date when the form does not ask for it.** Extra text can itself be a reason for rejection on some websites. Only add it when the form asks.

## Handwritten Versions

If the instructions ask for handwriting, print the photo or hold a slate, write clearly in black marker in capital letters, and photograph it in good light. Keep the slate below your chin so your face stays fully visible.

## Keep the Original

Save the original photo without text. If a later step or a different form asks for the photo without a name and date, you can make a clean copy without taking a new photo.
`,
  },
  {
    slug: 'signature-size-for-online-forms',
    title: 'Signature Size for Online Forms: Pixels, cm and KB',
    shortTitle: 'Signature Size: px, cm, KB',
    description: 'What "max width 450px and max height 200px", "6 cm × 2 cm" or "10–20KB" means for a signature upload, how to convert cm to pixels, and how to hit the range.',
    category: 'guidance',
    relatedTools: ['/tools/signature-resize', '/tools/photo-size-checker', '/tools/photo-signature-joiner'],
    published: '2026-11-05',
    updated: '2026-11-07',
    content: `# Signature Size for Online Forms: Pixels, cm and KB

There is no single "correct" signature size. Every application form sets its own numbers, and they are written in different ways: some give exact pixels, some give a maximum width and height, some give centimetres, and almost all give a KB limit. This guide explains how to read each kind of rule and turn it into a file the form accepts. Always take the actual numbers from the instructions for the form you are filling in.

## The Three Numbers an Upload Form Checks

| What the form says | What it means | Where you set it in KbSnap |
|---|---|---|
| Pixels (e.g. 140×60 px) | The width and height of the image file | Width and Height boxes |
| Centimetres (e.g. 6 cm × 2 cm) | A printed size; you convert it to pixels | Convert first (table below), then enter the pixels |
| File size (e.g. 10–20KB) | How big the JPG file is on disk | Target KB, or the 10–20KB preset |

DPI is only a link between centimetres and pixels. A form that checks the upload looks at the pixel size and the file size, not at the DPI written inside the file. Our [KB, pixels and DPI guide](/guides/kb-pixels-dpi-explained) explains this in more detail.

## "Max Width 450px and Max Height 200px": What It Means

A rule like **"signature must be max width 450px and max height 200px"** sets an upper limit on each side. Your image passes if its width is 450 pixels or less **and** its height is 200 pixels or less. It does not have to be exactly 450×200.

The simplest safe choice is to make the file **exactly 450×200 px**. That uses the full allowed box, keeps the writing large and readable, and leaves no doubt about the limits. If your signature is very long and thin, a shape such as 450×150 px also passes and leaves less empty paper above and below the ink.

What fails:

- **451 px or more in either direction.** A photo from a phone is usually 3000–4000 px wide, so an unresized photo always fails a maximum rule.
- **The right box, but sideways.** 200×450 is not the same as 450×200. Check that the width is the larger number for a normal signature.
- **A tiny image.** 120×50 px passes "max 450×200" but may fall under a minimum KB limit or look blurred to the person checking it.

If the form gives a **minimum** size too (for example "min 200×80, max 450×200"), stay between the two on both sides.

## Converting Centimetres to Pixels

Some forms describe the signature box in centimetres, for example **"6 cm × 2 cm"** or **"3.5 cm × 1.5 cm"**. To turn centimetres into pixels you need a DPI value: pixels = cm ÷ 2.54 × DPI. If the form states a DPI, use it. If it does not, 200 DPI is a reasonable starting point for an online upload, because it keeps the file small while staying readable.

| Size in cm | Pixels at 200 DPI | Pixels at 300 DPI |
|---|---|---|
| 6 × 2 cm | 472 × 157 px | 709 × 236 px |
| 5 × 2 cm | 394 × 157 px | 591 × 236 px |
| 4 × 2 cm | 315 × 157 px | 472 × 236 px |
| 3.5 × 1.5 cm | 276 × 118 px | 413 × 177 px |

Enter the pixel numbers in the [Signature Resizer](/tools/signature-resize), then set the KB limit from the same instructions.

## Hitting a KB Range Such as 10–20KB

A signature is mostly white paper, so it compresses very easily. That is why a signature resized to the right pixels often comes out at 4–8KB, which a form with a **10KB minimum** rejects even though it is "under 20KB".

- Open the [10–20KB signature preset](/tools/signature-resize?min=10&max=20#tool). It aims for 20KB and keeps the file at 10KB or more.
- If the file still comes out too small, increase the pixel size a little (for example 140×60 to 160×70) when the form allows it. A tiny image cannot hold 10KB of detail.
- Do not pad the file with a large white border to gain KB. Crop close to the ink instead and use a slightly larger pixel size.
- If the file is too big, reduce the pixel size towards the minimum the form allows, or lower the KB target.

## Writing the Signature Itself

- Sign on plain, unlined white paper with a dark pen. Most forms ask for black or blue ink; follow the form's instructions.
- Use your normal running signature. Many forms state that a signature written in capital letters will not be accepted.
- Sign once, large and clear. A signature squeezed into a small corner loses detail when it is cropped.
- Photograph it in daylight with the phone held flat above the paper, or use a scanner. Our [signature scanning guide](/guides/how-to-scan-signature) covers lighting and angles.

## Step by Step With KbSnap

1. Open the [Signature Resizer](/tools/signature-resize) and upload the photo or scan of your signature.
2. Enter the width and height in pixels. For a maximum-only rule, use the maximum (for example 450 and 200). For centimetres, convert using the table above.
3. Set the KB target, or start from the 10–20KB preset when the form gives that range.
4. Crop closely around the ink without cutting the first or last stroke.
5. Leave background cleanup on so grey paper turns white and the ink becomes darker.
6. Check the result screen: it shows the final pixels and KB before you download.
7. If you want a second opinion, drop the downloaded file into the [Photo Size Checker](/tools/photo-size-checker).

## Before You Upload: a Quick Checklist

- Width and height are inside every limit on the form, in the right orientation.
- The file size is inside the KB range, including the minimum.
- The file is a real JPG (not a renamed PNG or HEIC) if the form asks for JPG/JPEG.
- The ink is dark, the paper is white and the whole signature is visible.
- You kept the original photo so you can make another size later.

If one form asks for a combined image of your photo and signature on one page, use the [Photo & Signature Joiner](/tools/photo-signature-joiner) instead of uploading them separately.
`,
  },
  {
    slug: 'handwritten-declaration-thumb-impression',
    title: 'Handwritten Declaration & Thumb Impression Upload Guide',
    shortTitle: 'Declaration & Thumb Impression',
    description: 'How to write, photograph, crop and resize a handwritten declaration and a left thumb impression for an online form, and the mistakes that get them rejected.',
    category: 'technique',
    relatedTools: ['/tools/signature-resize', '/tools/resize-image-to-kb', '/tools/photo-size-checker'],
    published: '2026-11-05',
    updated: '2026-11-07',
    content: `# Handwritten Declaration & Thumb Impression Upload Guide

Many online forms ask for a photo and a signature. A few also ask for two more images: a **left thumb impression** and a **handwritten declaration**. Both are handwritten or inked on paper, so they behave much more like a signature than a photo when you resize them. This guide explains how to prepare each one so it passes the upload check and stays readable. The exact wording, pixel size and KB range always come from the instructions for your form.

## What Each Document Is

| Document | What it shows | Typical shape |
|---|---|---|
| Handwritten declaration | A short statement, copied in your own handwriting, that the information you gave is correct | Wide rectangle (landscape) |
| Left thumb impression | An ink print of your left thumb on white paper | Square or close to square |
| Signature | Your normal running signature | Wide, short rectangle |

Forms that ask for these usually give each one its own pixel size and KB range. A declaration is usually allowed a larger file than a signature, because it contains several lines of writing. For example, a form might ask for a declaration of around 800×400 px and a thumb impression of around 240×240 px — but use the numbers in your own form's instructions, not these examples.

## Writing the Handwritten Declaration

1. **Copy the exact text from the instructions.** The declaration wording is given in the form's instructions. Write it word for word, with your name where the instructions show a blank.
2. **Use your own handwriting.** The declaration is meant to be a handwriting sample. Do not type it, print it, or ask someone else to write it.
3. **Write in normal running handwriting.** Some forms say a declaration written in capital letters will not be accepted.
4. **Use black or blue ink on plain white paper,** as the instructions ask. Avoid lined notebook paper; the lines show up in the image and make the text harder to read.
5. **Leave space around the text.** Write in the middle of the page with a margin on all sides, so cropping does not cut letters off.
6. **Keep it to a neat block.** Large, even writing across 3–5 lines resizes far better than small writing squeezed into one corner.

## Making the Left Thumb Impression

1. Use a stamp-pad with **blue or black ink**, as the instructions ask.
2. Press your **left thumb** lightly onto the pad so it is evenly covered, not soaked.
3. Press it onto plain white paper with steady pressure and lift it straight up. Do not slide it; a smudged print may be rejected.
4. Make two or three prints on the same sheet and choose the clearest one, where the ridge lines are visible.
5. If you cannot give a left thumb impression, follow the instructions — forms usually explain what to do instead. Do not substitute another finger on your own.

## Photographing or Scanning Them

- **Light:** use daylight from a window or a bright, even lamp. A shadow across the paper turns the background grey and hides faint strokes.
- **Angle:** hold the phone flat above the paper, not at an angle, so the lines of text stay straight.
- **Distance:** fill most of the frame with the declaration or the thumb print. Zooming in later loses detail.
- **Scanning apps:** a phone's built-in document scanner (in Google Drive, Files or the iPhone Notes app) flattens and straightens the page well.

If the image comes out as HEIC on an iPhone, convert it first with [HEIC to JPG](/tools/heic-to-jpg) or change the camera format; our [HEIC guide](/guides/heic-to-jpg-iphone-photo-uploads) shows how.

## Resizing to the Pixel Size and KB Range

Because both documents are dark ink on white paper, the [Signature Resizer](/tools/signature-resize) is the best fit for them: its background cleanup turns grey paper white and makes the ink darker, which is exactly what a reviewer needs to read.

1. Open the Signature Resizer and upload the declaration (or the thumb impression).
2. Enter the width and height in pixels from the form's instructions. For a thumb impression, use a square size if the instructions give one.
3. Enter the maximum KB as the target.
4. Crop around the text or the print, keeping a small white margin.
5. Process and check the final pixels and KB on the result screen.

**If the file comes out below the minimum KB:** cleaned-up handwriting compresses very well, so a declaration can come out too small. Increase the pixel size towards the largest the form allows, or untick background cleanup so some paper texture stays, or use [Resize Image to KB](/tools/resize-image-to-kb). Never add a big blank border just to make the file heavier.

**If it comes out above the maximum:** reduce the pixel size towards the smallest allowed, or lower the KB target.

## Common Reasons These Uploads Are Rejected

- The declaration is typed, printed or written by someone else.
- The declaration is written in capital letters when the instructions ask for normal handwriting.
- The wording differs from the text in the instructions, or your name is missing.
- The thumb impression is smudged, too faint or too heavily inked to show ridges.
- The right thumb (or a finger) was used without the instructions allowing it.
- The image is sideways, upside down or cropped through the text.
- The file is outside the pixel size or the KB range, including a file that is too small.
- The four images were uploaded in the wrong boxes — for example the signature in the declaration slot.

## Before You Submit

Open each downloaded file once more and read it at the size the website will show. Check the pixel size and KB with the [Photo Size Checker](/tools/photo-size-checker), and keep the original photos so you can make a new copy if the website asks you to upload again. For the photo and signature themselves, see [signature sizes in pixels, cm and KB](/guides/signature-size-for-online-forms) and [common photo rejection reasons](/guides/photo-rejection-reasons).
`,
  },
];

export function getGuideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

export function getGuidesByCategory(category: string): Guide[] {
  return GUIDES.filter((guide) => guide.category === category);
}

export function getAllGuides(): Guide[] {
  return GUIDES;
}

export function getGuideStaticParams() {
  return GUIDES.map((guide) => ({
    slug: guide.slug,
  }));
}
