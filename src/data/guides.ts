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
  category: 'comparison' | 'exam-specific' | 'technique' | 'guidance';
  relatedExams: string[]; // exam IDs
  /** /tools paths shown as "Tools for this guide"; noindexed tools are skipped. */
  relatedTools?: string[];
  /** ISO dates; `updated` defaults to CONTENT_UPDATED. */
  published?: string;
  updated?: string;
  /** Official documents the guide's exam rules were checked against. */
  sources?: GuideSource[];
  content?: string;
}

export const GUIDES: Guide[] = [
  {
    slug: 'passport-vs-exam-photo',
    title: 'Passport Size Photo vs Exam Photo: mm, Pixels & KB',
    shortTitle: 'Passport vs Exam Photo',
    description: 'A printed passport photo and an exam upload photo follow different rules. Learn how millimetres, pixels, DPI and KB relate, and how to turn one into the other.',
    category: 'comparison',
    relatedExams: ['upsc', 'ssc-cgl', 'neet-ug', 'jee-main'],
    relatedTools: ['/tools/passport-size-photo-maker', '/tools/resize-image-to-kb', '/tools/add-name-date-on-photo'],
    updated: '2026-09-27',
    content: `# Passport vs. Exam Photo: What's the Difference?

Many candidates assume the passport-size photo they had printed at a studio is also what an exam portal wants. It usually isn't. A printed passport photo is measured in **millimetres**; an exam upload is measured in **pixels and kilobytes (KB)**. Mixing up the two is one of the most common reasons an upload is rejected.

## The Short Version

| Feature | Printed passport photo | Exam / job portal upload |
|---|---|---|
| Measured in | Millimetres (e.g. 35×45 mm) | Pixels (e.g. 200×230 px) |
| What matters | Physical size on paper | Pixel width, height and file size |
| File size | Not relevant | Strict KB range (e.g. 20–50KB) |
| Format | Glossy/matte print | JPG/JPEG file |
| Checked by | A person looking at the print | Software on the portal, then a person |

## Millimetres, Pixels and DPI

DPI (dots per inch) links the two worlds. It tells a printer how many pixels to squeeze into one inch of paper. Photo labs print at about **300 DPI**, so a 35×45 mm photo needs about **413×531 pixels**:

- 35 mm ÷ 25.4 × 300 ≈ 413 px wide
- 45 mm ÷ 25.4 × 300 ≈ 531 px tall

Exam portals do not print anything, so for an upload **DPI does not matter at all** — only the pixel width, pixel height and file size do. A 200×230 px photo is the same file whether its metadata says 72 DPI or 300 DPI. If a form mentions DPI, it is usually just a hint about the expected pixel count; follow the pixel and KB numbers.

## Why a Studio Photo Often Fails Online

- **Too many pixels.** A phone photo is usually 3000–4000 pixels wide; a scanned studio print can be 1000+ pixels. The portal wants a small, exact size.
- **Too many kilobytes.** A 2–5 MB file is 50–100 times bigger than a typical 20–50KB limit.
- **Wrong shape.** The portal may want a different aspect ratio than 35×45 mm. For example, a square 1:1 box or a 3:4 box. Stretching a photo to fit makes faces look wide or thin, so it must be **cropped**, not stretched.
- **Scan quality.** Scanning a print adds paper texture, glare and colour casts. A fresh digital photo against a plain wall is almost always better.

## Turning One Into the Other

**From a digital photo to an exam upload:**

1. Take a front-facing photo in daylight against a plain light wall.
2. Open the exam's page in the [exam directory](/tools#exam-directory), or use [Resize Image in KB](/tools/resize-image-to-kb) and enter the pixel size and KB limit from your notification.
3. Crop so your face and the top of your shoulders fill the frame, then download and check the size shown.

**From a digital photo to prints:** use the [Passport Size Photo Maker](/tools/passport-size-photo-maker). It makes a 300 DPI photo (for example 413×531 px for 35×45 mm) and an A4 or 4×6 inch sheet you can print at any photo shop. Ask for "actual size" printing, not "fit to page".

## Things That Are the Same

Both kinds of photo usually expect a recent photo (often taken within the last 3–6 months), a neutral expression, both ears and eyebrows visible, no caps or dark glasses, even lighting and a plain light background. If your exam also wants your name and the date of photo printed on it, see [Add Name & Date on Photo](/tools/add-name-date-on-photo).

## Always Check the Notification

Sizes change between recruitment cycles, and different posts under the same body can use different rules. Treat any preset — including ours — as a starting point and confirm the pixel size, KB range and background colour in the official notification before you upload.
`,
  },
  {
    slug: 'photo-rejection-reasons',
    title: 'Exam Photo Rejected? 10 Common Reasons and How to Fix Each',
    shortTitle: 'Photo Rejection Reasons',
    description: 'Wrong pixel size, a file outside the KB range, HEIC instead of JPG, a sideways photo: 10 reasons portals reject photos and signatures, with a fix for each.',
    category: 'guidance',
    relatedExams: ['ssc-cgl', 'neet-ug', 'upsc', 'ibps'],
    relatedTools: ['/tools/photo-size-checker', '/tools/resize-image-to-50kb', '/tools/heic-to-jpg', '/tools/add-name-date-on-photo'],
    updated: '2026-09-29',
    content: `# Exam Photo Rejected? 10 Common Reasons and How to Fix Each

Most rejections come from a short list of predictable problems. Some are caught by the portal the moment you upload; others are caught later by a person checking your application, which is worse because you may not find out until the admit card stage. Work through this list before you submit.

## Problems the Portal Catches Immediately

1. **Wrong pixel size.** The notification asks for, say, 200×230 pixels and the file is 413×531. Crop to the exact size, and crop rather than stretch — stretching makes faces look too wide or too thin.

2. **File size outside the KB range.** A 150KB file for a 20–50KB slot is rejected, and so is a 12KB file when the minimum is 20KB. Aim for the middle of the range, not the edge.

3. **Not a real JPG.** Renaming \`photo.png\` to \`photo.jpg\` does not change the format inside the file, and many portals check the contents. Re-save or convert the image instead.

4. **iPhone HEIC files.** iPhones save photos as HEIC by default, which most portals do not accept. Convert to JPG first — see [HEIC vs JPG on iPhone](/guides/heic-to-jpg-iphone-photo-uploads).

5. **Sideways or upside-down photo.** Phones store rotation as a tag that some portals ignore, so a photo that looks upright on your phone arrives sideways. Re-save it with a tool that applies the rotation to the pixels.

## Problems a Verifier Catches Later

6. **Face too small, cut off or tilted.** Your face and the top of your shoulders should fill most of the frame, looking straight at the camera.

7. **Too dark, too bright or harsh shadows.** Take the photo in daylight facing a window, not under a ceiling light and not with the window behind you. See [Taking Exam Photos at Home](/guides/live-photo-capture-guide).

8. **Background not plain.** Most notifications ask for a plain white or light background. A patterned wall, a door frame or a visible room behind you is a common reason for rejection at verification.

9. **Glare on glasses, caps, dark glasses.** Remove anything that hides your eyes or forehead unless your notification allows it.

10. **Old or wrong requirements.** Rules change between recruitment cycles, and different posts under the same body can differ. A size copied from last year's form, or from a website, can be out of date. Always check the current notification.

## Signature Problems

- **Wrong ink colour.** Many notifications specify black ink (some allow dark blue). Follow the wording in yours.
- **Signature too small in the box.** A tiny signature surrounded by empty paper is hard to read at 140×60 pixels. Crop close so the signature fills most of the box.
- **Faint or grey ink.** Light pressure or a scan in poor light makes the signature fade. Sign firmly and scan in daylight, then increase contrast if needed.
- **Signature in CAPITAL letters.** Several recruitment bodies, including IBPS, do not accept block-letter signatures. Use your normal running signature.
- **Wrong shape.** Signature boxes are wide rectangles. Squeezing a signature into a square, or a square scan into a wide box, distorts it.

## Before You Click Submit

- Open the downloaded file and check its pixel size and KB size.
- Look at it at 100% zoom: is your face sharp and is the signature readable?
- Compare every number with the current notification, not a guide or preset.
- Keep the original photo so you can make a new copy if the portal still refuses it.

KbSnap's tools crop to an exact pixel size, compress to a KB range, convert HEIC and fix rotation in your browser, and show the final size before you download — but the requirement you enter should always come from your notification.
`,
  },
  {
    slug: 'how-to-scan-signature',
    title: 'How to Scan a Signature Properly for Exam Upload',
    shortTitle: 'Scan a Signature',
    description: 'Get your signature right: hardware tips, lighting, and best practices for scanning or photographing signatures for exam portals.',
    category: 'technique',
    relatedExams: [],
    relatedTools: ['/tools/signature-resize-10kb-to-20kb', '/tools/signature-resize'],
    content: `# How to Scan a Signature Properly for Exam Upload

Signatures are often the hardest document to get right for exam upload — lighting, ink visibility, and cropping are all critical. Here's how to do it correctly.

## Hardware Options

| Method | Quality | Cost | Time |
|--------|---------|------|------|
| **Desktop Scanner** | Excellent | ₹4,000–15,000 | 1 min |
| **Smartphone Camera** | Good (with proper lighting) | Free (you already have one) | 1 min |
| **Photocopy / Cyber Café Scan** | Good | ₹5–20 per scan | 2 min |

### Recommended: Smartphone + Lighting

Most candidates have a smartphone but no scanner. If your phone's camera is decent (any modern iPhone or Android), you can get a valid signature with proper setup:

1. **Lighting:** Place your signature under a bright lamp or window (daylight). Shadows make signatures too light.
2. **Angle:** Hold the phone camera perpendicular (straight down), not at an angle.
3. **Background:** Use plain white paper; avoid yellowed or colored paper.
4. **Distance:** Fill the frame with just your signature and a small margin. Close-up is better than zoomed-out.

## Step-by-Step: Smartphone Scanning

1. **Write your signature** in black ink on white paper (same ink you'll use on exam day).
2. **Place under bright light** (lamp, window, or daylight).
3. **Open a scanning app** if available (iPhone: Notes → Scan Documents; Android: Google Drive → Scan), or use the normal camera.
4. **Align the phone** so the signature fills the viewfinder with a 1cm margin.
5. **Take the photo**, review for clarity and contrast.
6. **Crop and rotate** if needed so the signature is level and centered.
7. **Upload to kbsnap.in** with any adjustments (brightness, contrast, cleanup threshold).

## Common Smartphone Mistakes

- ❌ **Bad lighting (shadow on signature):** Signature appears too light, fails portal's contrast check → **Rejected**
- ❌ **Angle (phone held at 45°):** Signature appears skewed or distorted → **Rejected**
- ❌ **Too far away:** Signature is small in the frame; cropping to 400×200px loses detail → **Rejected**
- ❌ **Colored paper (cream, yellow):** Portal's contrast check fails (expects white background) → **Rejected**
- ❌ **Glare or reflection:** White areas blow out, signature details lost → **Rejected**

## Adjustments After Capture

Use kbsnap.in's adjustment sliders:
- **Brightness:** If signature is too light or dark.
- **Contrast:** If signature merges into the background.
- **Signature Cleanup Threshold:** Cleans up grey shadows from the paper and darkens faint ink (default 235, adjust down if too aggressive).

## Pro Tip: Use a Signature Reference

Some candidates sign differently every time. For exam upload:
1. Practice your signature 5–10 times on paper with your exam-day pen.
2. Pick the one that looks best and most professional.
3. Scan that one signature.
4. Use the same signature when you sign documents at the exam center (consistency matters for fraud prevention).
`,
  },
  {
    slug: 'live-photo-capture-guide',
    title: 'Take an Exam Photo at Home: Light, Background, Framing',
    shortTitle: 'Taking the Photo Yourself',
    description: 'Where to stand, which light to use, how far away the camera should be and how to frame your face, so a photo taken at home passes the portal check first time.',
    category: 'technique',
    relatedExams: [],
    relatedTools: ['/tools/resize-image-to-kb', '/tools/heic-to-jpg', '/tools/add-name-date-on-photo'],
    content: `# Taking Exam Photos at Home: Camera Settings and Lighting

Most candidates take exam photos at home using a smartphone. Here's how to get it right on the first try, without a visit to a professional photo studio.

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
| **Aspect Ratio** | Auto (let the phone handle it; kbsnap.in will crop to the exam ratio) |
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
- **Expression:** Neutral (not smiling for most exams; check your exam's guidelines).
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
- ❌ **Expressions (smiling, frowning, eyes closed):** Check your exam rules; most require neutral/serious → **Rejected**

## Post-Processing (Before Upload)

Use kbsnap.in to fine-tune:
- **Brightness:** If face is too dark.
- **Contrast:** If face blends into background.
- **Crop:** The tool locks to the exam's aspect ratio, so you can pan/zoom within the locked frame.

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
    slug: 'bank-exam-document-upload',
    title: 'Bank Exam Uploads: Photo, Signature, Thumb and Declaration',
    shortTitle: 'Bank Exam Four Documents',
    description: 'IBPS, SBI and RBI forms ask for four documents: exact sizes, how to write the handwritten declaration, thumb impression rules and mistakes that get rejected.',
    category: 'exam-specific',
    relatedExams: ['ibps', 'sbi-clerk', 'sbi-po', 'rbi-assistant'],
    relatedTools: ['/tools/resize-image-to-50kb', '/tools/signature-resize-10kb-to-20kb', '/tools/photo-signature-joiner'],
    sources: [
      {
        title: 'IBPS CRP-PO/MTs-XVI detailed notification (June 2026), scanning and upload guidelines',
        url: 'https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XVI_Final_V1_30.06.2026.pdf',
      },
    ],
    content: `# IBPS & Bank Exam Uploads: Photo, Signature, Thumb and Declaration

Most exams ask for a photo and a signature. Bank recruitment forms from IBPS, and often SBI and RBI, ask for **four documents**: photograph, signature, left thumb impression and a handwritten declaration. The application cannot be submitted until all four pass the portal's checks.

## The Four Documents at a Glance

| Document | Pixel size | File size | What to prepare |
|----------|-----------|-----------|-----------------|
| **Photograph** | 200×230px | 20–50KB | Recent colour passport-style photo, light background |
| **Signature** | 140×60px | 10–20KB | Black ink on white paper |
| **Left thumb impression** | 240×240px | 20–50KB | Blue or black ink on white paper |
| **Handwritten declaration** | 800×400px | 50–100KB | Black ink, your own handwriting, in English |

These are the sizes used in recent IBPS notifications and in the KbSnap presets. Always confirm them in the notification you are applying under.

## 1. Photograph

- Take the photo against a plain white or light background, facing the camera, with both ears visible if possible.
- Do not wear a cap or dark glasses. Religious headwear is allowed but must not cover the face.
- At 200×230px the photo is small, so crop close: your face should fill most of the frame.
- Keep the same photo handy — bank exams usually ask you to bring printed copies of the uploaded photo to the exam and to the interview.

## 2. Signature

- Sign on plain white paper with a black ink pen. Use your normal running signature.
- **Signatures in CAPITAL letters are not accepted** by IBPS.
- The same signature is matched against your call letter, attendance sheet and joining documents, so sign the way you always will.
- 140×60px is tiny. Crop tightly around the ink so the signature fills the box, and keep paper cleanup on so the background turns clean white.

## 3. Left Thumb Impression

- Use a stamp pad with blue or black ink and press your **left** thumb once on white paper. Do not smudge or roll it.
- If you do not have a left thumb, notifications allow the right thumb — check the exact wording.
- Scan or photograph the impression straight on, in good light, and crop it to a square.
- The ridges must be visible. A blob of ink with no lines, or a very faint print, is a common rejection reason.

## 4. Handwritten Declaration

Write the declaration text given in your notification on white paper in black ink. Recent IBPS notifications use this wording:

**"I, _______ (Name of the candidate), hereby declare that all the information submitted by me in the application form is correct, true and valid. I will present the supporting documents as and when required."**

- Write it yourself, in English, in your normal handwriting — **not in CAPITAL letters**.
- A declaration typed or written by someone else is not accepted, and the application can be cancelled later.
- Write your full name exactly as in the application form.
- Leave a margin around the text so nothing is cut off when you crop to 800×400px (a 2:1 box).

## Preparing All Four Files with KbSnap

- **Photo and signature:** open the IBPS, SBI Clerk, SBI PO or RBI Assistant exam page — both presets are already set to the exact pixels and KB range.
- **Thumb impression:** use Resize Image in KB with a custom size of 240×240px and a 50KB maximum.
- **Declaration:** use Resize Image in KB with a custom size of 800×400px and a 100KB maximum. Keep it above 50KB; if the result is too small, crop a little wider or use a sharper photo of the page.
- Check the pass/fail result for every file before you download it.

## Common Rejection Reasons

- ❌ Signature or declaration written in CAPITAL letters
- ❌ Declaration text typed, or written in someone else's handwriting
- ❌ Thumb impression smudged, too faint or from the wrong thumb
- ❌ Photo and signature uploaded in each other's slots
- ❌ Declaration file below the 50KB minimum after heavy compression
- ❌ Blurry or skewed scans taken at an angle

## After You Submit

Keep the original photos and papers. Bank exams often ask candidates to repeat the signature, thumb impression and declaration in person at the exam centre, and the handwriting is compared with what you uploaded.
`,
  },
  {
    slug: 'reduce-photo-size-in-kb-on-phone',
    title: 'Reduce Photo Size in KB on Your Phone (Android & iPhone)',
    shortTitle: 'Reduce Photo KB on Phone',
    description: 'A step-by-step way to shrink a phone photo to 20KB, 50KB or 100KB for an online form without making it blurry — and why the obvious shortcuts fail.',
    category: 'technique',
    relatedExams: ['ssc-cgl', 'ibps', 'rrb-ntpc', 'neet-ug'],
    relatedTools: ['/tools/resize-image-to-kb', '/tools/signature-resize-10kb-to-20kb', '/tools/resize-image-to-200kb'],
    published: '2026-09-27',
    content: `# How to Reduce Photo Size in KB on Your Phone

A photo from a modern phone is usually **2–6 MB** and **3000–4000 pixels** wide. Most application forms want something like **20–50KB** at a few hundred pixels. That is a 50–100× reduction, and how you do it decides whether the result looks sharp or blocky.

## Why File Size Depends on Two Things

The KB size of a JPG depends mainly on:

1. **Pixel dimensions** — a 4000×3000 photo has 12 million pixels; a 200×230 photo has 46 thousand. Fewer pixels means far fewer bytes.
2. **JPEG quality** — lower quality throws away fine detail to save bytes.

The right order is: **first set the exact pixel size the form asks for, then lower quality only as much as needed.** Doing it the other way round — squeezing a full-size photo down with very low quality — produces the blotchy, smudged faces that portals and verifiers reject.

## Step by Step

1. **Take a fresh photo.** Stand facing a plain light wall, about an arm's length from a window. Avoid night mode and zoom; both add noise that costs bytes.
2. **Find the exact requirement** in your notification: width × height in pixels and the minimum–maximum KB. If the form only gives a maximum (for example "under 50KB"), aim for 60–90% of it.
3. **Open a resizer that works in your browser.** On [Resize Image in KB](/tools/resize-image-to-kb), pick the KB limit, enter the pixel size, and choose your photo. Nothing is uploaded, so it works for ID documents too.
4. **Crop, don't stretch.** Drag the frame so your face and the top of your shoulders fill it. Stretching a photo into a different shape makes faces look too wide or too thin.
5. **Download and check** the size and dimensions shown before you upload. A good result is inside the range with a small margin, not exactly on the limit.

For common targets there are pages with the size already selected: [50KB](/tools/resize-image-to-50kb), [100KB](/tools/resize-image-to-100kb) and [200KB](/tools/resize-image-to-200kb), or choose any limit from [Resize Image in KB](/tools/resize-image-to-kb).

## Shortcuts That Usually Fail

- **Sending the photo to yourself on WhatsApp.** It shrinks the file but to an unpredictable size and shape, and often not below the limit.
- **Screenshotting the photo.** A screenshot adds your screen's resolution and status bar, and is usually a PNG — a different format.
- **Renaming the file extension.** Changing \`photo.png\` to \`photo.jpg\` does not convert it; many portals check the real format and reject it.
- **Using the phone's "Small" camera setting.** It lowers pixels but not to the exact size, and quality settings vary by phone.

## iPhone Notes

iPhones save photos as **HEIC** by default. Many portals accept only JPG/JPEG. Either convert first with [HEIC to JPG](/tools/heic-to-jpg), or use a resizer that reads HEIC directly (the KbSnap tools do). To avoid HEIC in future: Settings → Camera → Formats → **Most Compatible**.

## Android Notes

Some Android galleries show "Edit → Resize", but the result is a fixed percentage, not an exact pixel size, and it does not let you choose a KB limit. The camera app may also add a watermark ("Shot on…") — turn it off in camera settings before taking an exam photo.

## If the Photo Still Won't Fit

- **Too big at the lowest sensible quality?** The pixel size is probably larger than required — check the notification again. A plain background also helps a lot.
- **Too small (below the minimum KB)?** Rare, but it happens with very small pixel sizes. Increase quality, or open your exam in the [exam directory](/tools#exam-directory) — exam pages aim for a size inside both the minimum and maximum.
- **Portal still says "invalid"?** Read [Why Was My Exam Photo Rejected?](/guides/photo-rejection-reasons) for the other common causes.
`,
  },
  {
    slug: 'kb-pixels-dpi-explained',
    title: 'KB vs Pixels vs DPI: What Photo Upload Forms Check',
    shortTitle: 'KB vs Pixels vs DPI',
    description: 'Does 200 DPI change the KB? How many pixels is 3.5×4.5 cm? Which number does the portal check? KB, pixels and DPI explained with worked examples.',
    category: 'guidance',
    relatedExams: ['upsc', 'ibps', 'sbi-clerk', 'gate'],
    relatedTools: ['/tools/resize-image-to-kb', '/tools/image-compressor'],
    published: '2026-09-27',
    content: `# KB, Pixels and DPI Explained

Application forms describe photos with a mix of units — pixels, centimetres, KB and sometimes DPI. Understanding what each one means makes almost every upload problem easy to fix.

## Pixels: the Size of the Image

A digital image is a grid of coloured dots called pixels. "200×230 pixels" means 200 dots wide and 230 dots tall. This is the number most portals check first. If the form says the photo must be exactly 200×230, a 201×230 image can be rejected.

**Aspect ratio** is the shape: width divided by height. 200×230 is a slightly tall rectangle; 400×400 is a square; a signature box such as 140×60 is wide and short. If you resize a photo to a different shape without cropping, it gets stretched.

## KB: the Size of the File

KB (kilobytes) is how much storage the file takes. 1 KB = 1,024 bytes, and 1 MB = 1,024 KB. File size depends on the number of pixels, the JPEG quality, and how much detail the picture contains — a plain background compresses far better than a busy one.

Forms usually give a **range**, for example 20–50KB. Both ends matter: some portals reject files that are *too small* as well as too large, because a tiny file often means a blurry photo.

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

- **JPG and JPEG** are the same format with two spellings. Most portals require it.
- **PNG** is lossless and much larger for photos. Convert with [PNG to JPG](/tools/png-to-jpg) if the portal wants JPG.
- **HEIC** is the iPhone default and is rarely accepted. Convert with [HEIC to JPG](/tools/heic-to-jpg).

Changing only the file extension does not change the format. Always re-save the image.

## PDFs Follow Similar Rules

Document uploads (certificates, caste or income certificates, marksheets) are often PDFs with a KB limit. A scanned page is mostly an image, so the same ideas apply: fewer pixels and lower image quality mean a smaller file. See [How to Compress a PDF for an Online Application](/guides/compress-pdf-for-online-application).

## Quick Checklist

- Pixel width and height exactly as asked
- File size inside the KB range, with a small margin
- Correct format (usually JPG/JPEG)
- Correct shape — cropped, not stretched
- Plain background and sharp face

The [exam directory](/tools#exam-directory) lists commonly published sizes for many exams, but always confirm them in the current notification.
`,
  },
  {
    slug: 'compress-pdf-for-online-application',
    title: 'How to Compress a PDF for an Online Application',
    shortTitle: 'Compress PDF for Forms',
    description: 'Why certificate PDFs are too large, how to get them under 100KB, 200KB or 500KB, and how to keep the text readable when a portal has a strict limit.',
    category: 'technique',
    relatedExams: ['ibps', 'sbi-po', 'upsc', 'ssc-cgl'],
    relatedTools: ['/tools/compress-pdf', '/tools/compress-pdf-to-100kb', '/tools/compress-pdf-to-200kb', '/tools/split-pdf', '/tools/merge-pdf', '/tools/pdf-to-jpg'],
    published: '2026-09-27',
    content: `# How to Compress a PDF for an Online Application

Recruitment, admission and scholarship portals often ask for certificates, marksheets or ID proofs as a PDF under a limit like **100KB, 200KB or 500KB**. A phone scan of a single page can easily be 2–3 MB. Here is how to bring it down without making it unreadable.

## Why Your PDF Is So Big

There are two very different kinds of PDF:

1. **Digital PDFs** — downloaded from DigiLocker, a university site or created from Word. The text is real text, which takes very little space. These are often already small; if not, the size usually comes from embedded images or fonts.
2. **Scanned PDFs** — made by a scanner app or by turning photos into a PDF. Every page is a big photo. This is why they are large, and why they compress well.

## Step by Step

1. **Start from the best source.** If you can download the official digital PDF, use it instead of scanning a printout.
2. **Remove what the form doesn't need.** Blank back pages, instructions pages and duplicates all cost bytes. Use [Split PDF](/tools/split-pdf) to keep only the pages you need.
3. **Compress to your limit.** Open [Compress PDF](/tools/compress-pdf) and pick the limit, or use a size page such as [100KB](/tools/compress-pdf-to-100kb) or [200KB](/tools/compress-pdf-to-200kb).
4. **Check the result.** Open the downloaded file and zoom into small print — roll numbers, dates and seals must still be readable.

## How KbSnap Compresses (and When Text Stays Selectable)

KbSnap first shrinks only the **images inside** the PDF and leaves the text untouched, so digital certificates keep sharp, selectable text. If that is not enough to reach a very small limit, it converts each page into a compressed image and lowers the resolution step by step. The result tells you which method was used, and the file never leaves your device.

## How Many Pages Fit?

| Limit | Scanned pages that usually stay readable |
|---|---|
| 100KB | 1–2 clean pages |
| 200KB | 2–4 pages |
| 500KB | 5–10 pages |

These are rough guides for phone scans of black text on white paper. Coloured documents, photos and stamps need more space per page.

## Several Documents in One File

When a form has one slot for "all educational certificates", combine them with [Merge PDF](/tools/merge-pdf), which also accepts JPG photos of documents. Put the pages in the order the form lists them and set the size cap inside the tool before you download.

## When the Portal Wants JPG, Not PDF

Some portals only accept images. Use [PDF to JPG](/tools/pdf-to-jpg) to turn each page into a JPG, with an optional KB limit per image.

## Scanning Tips That Save the Most Space

- Scan in daylight on a dark, plain surface so the page edges are clear.
- Crop to the paper edge — the desk around the page is wasted space.
- Use "document" or "black & white" mode in your scanner app for text-only pages.
- Avoid shadows from your phone; hold it parallel to the page.

See [How to Scan Documents With Your Phone](/guides/scan-documents-with-phone) for more.

## Common Mistakes

- Compressing a PDF again and again — each round reduces quality further. Always start from the original.
- Using password-protected PDFs — most portals cannot open them. Remove the password first in your PDF viewer.
- Uploading a PDF that is just under the limit but unreadable — the verifier may still reject it.
`,
  },
  {
    slug: 'scan-documents-with-phone',
    title: 'How to Scan Documents With Your Phone for Government Forms',
    shortTitle: 'Scan Documents With Phone',
    description: 'Get clean, readable, small scans of certificates, ID cards and marksheets using only your phone — lighting, framing, cropping and file-size tips.',
    category: 'technique',
    relatedExams: ['ibps', 'sbi-clerk', 'rrb-ntpc', 'ssc-cgl'],
    relatedTools: ['/tools/jpg-to-pdf', '/tools/merge-pdf', '/tools/compress-pdf-to-200kb', '/tools/resize-image-to-200kb'],
    published: '2026-09-27',
    content: `# How to Scan Documents With Your Phone

You do not need a scanner to prepare documents for an online application. A phone camera and a few habits give scans that are sharp, readable and small enough for strict upload limits.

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

Zoom into the smallest text on the final file: roll numbers, dates, certificate numbers and seals must be readable. If they are not, try a slightly larger KB limit (if the form allows it) or rescan in better light. A file that is under the limit but unreadable can still be rejected at document verification.

## Special Cases

- **Laminated cards (Aadhaar, PAN, driving licence):** tilt the card slightly away from the window to remove glare, or take the photo in shade.
- **Stamps and signatures in colour:** keep colour mode on; black-and-white mode can make blue stamps disappear.
- **Handwritten declarations:** write in black ink on plain white paper, and scan it the same way as a signature — see [How to Scan a Signature](/guides/how-to-scan-signature).
- **Photographs of photos:** avoid them for your applicant photo. Take a fresh digital photo instead.

## Privacy

Documents contain personal details. Be careful with apps that upload files to a server for processing. KbSnap's tools run in your browser — files are processed on your phone and are not uploaded.
`,
  },
  {
    slug: 'heic-to-jpg-iphone-photo-uploads',
    title: 'iPhone Photos Rejected? HEIC vs JPG and How to Fix It',
    shortTitle: 'HEIC vs JPG on iPhone',
    description: 'Why application portals reject iPhone photos, how to convert HEIC to JPG in seconds, and the camera setting that stops the problem for good.',
    category: 'technique',
    relatedExams: ['neet-ug', 'jee-main', 'ssc-cgl', 'upsc'],
    relatedTools: ['/tools/heic-to-jpg', '/tools/resize-image-to-kb'],
    published: '2026-09-27',
    content: `# iPhone Photos Rejected? HEIC vs JPG and How to Fix It

If you took your photo on an iPhone, the most common reason an upload fails is simple: the file is **HEIC**, not JPG.

## What Is HEIC?

HEIC (High Efficiency Image Container) is the default photo format on iPhones since iOS 11. It keeps photos about half the size of a JPG at the same quality, which saves storage. But many exam, bank and government portals — and older Windows computers — only accept **JPG/JPEG**.

Signs your file is HEIC:

- The file name ends in \`.heic\` or \`.heif\`.
- The portal says "invalid file type" even though the photo looks normal.
- The file opens on your iPhone but not on a Windows PC.

## Convert HEIC to JPG

1. Open [HEIC to JPG](/tools/heic-to-jpg) in Safari on your iPhone (or on any computer).
2. Choose your photos — up to 20 at once.
3. Keep Quality at 90%, or choose a KB limit if the form has one. For a typical exam photo limit, use [HEIC to JPG](/tools/heic-to-jpg) and set the KB cap in the tool before you download.
4. Download the JPG files.

The conversion happens on your phone; the photos are not uploaded anywhere.

## Stop iPhone From Saving HEIC

Go to **Settings → Camera → Formats → Most Compatible**. New photos will be saved as JPG. Photos you have already taken stay HEIC, so convert those.

## Other iPhone Pitfalls

- **Rotation.** iPhones store rotation as a tag instead of rotating the pixels. Some portals ignore the tag and show your photo sideways. Converting with a tool that applies the rotation (KbSnap does) fixes this.
- **Live Photos and Portrait mode.** Only a still frame is uploaded, but Portrait mode's blurred background can look unnatural in an ID photo. Use the normal Photo mode.
- **Front camera mirroring.** The selfie camera may mirror the image, which flips any text you are holding (for example a name slate). Turn off Settings → Camera → Mirror Front Camera, or use the rear camera with someone's help.
- **Size.** Even after converting to JPG, a 12-megapixel photo is 2–4 MB. You still need to resize it to the pixel size and KB range in your notification — see [How to Reduce Photo Size in KB](/guides/reduce-photo-size-in-kb-on-phone).

## Why Not Just Rename the File?

Renaming \`IMG_1234.HEIC\` to \`IMG_1234.jpg\` does not change the format inside the file. Many portals read the file's actual contents, detect HEIC, and reject it — or accept it and then fail to display it to the verifier. Always convert.
`,
  },
  {
    slug: 'name-and-date-on-exam-photo',
    title: 'How to Add Name and Date on an Exam Photo (the Right Way)',
    shortTitle: 'Name & Date on Photo',
    description: 'When exams ask for your name and "date of photo" on the photograph, what they usually expect, how to add it neatly, and mistakes that lead to rejection.',
    category: 'guidance',
    relatedExams: ['neet-ug', 'ssc-cgl', 'ssc-chsl', 'tnpsc'],
    relatedTools: ['/tools/add-name-date-on-photo', '/tools/resize-image-to-50kb'],
    published: '2026-09-27',
    content: `# How to Add Name and Date on an Exam Photo

Some exams ask for the candidate's **name** and the **date the photo was taken** to appear on the photograph itself. The aim is to make sure the photo is recent and belongs to you. The exact rules differ by exam and change between years, so treat this guide as practical advice and follow your notification wherever it differs.

## What Is Usually Expected

- **Where:** a plain strip at the bottom of the photo, below your face. Your face must not be covered.
- **What:** your name as written in the application, and the date of photo in a numeric format such as DD/MM/YYYY.
- **How it looks:** dark text on a white or light strip, large enough to read at the small upload size.
- **When:** the date is the day the photo was taken — not the day you apply. Many exams also want the photo to be recent (for example taken within the last few months).

Some exams instead want the name and date **handwritten on a slate** or placard that you hold while being photographed, or **printed on the physical photo** you paste on an admit card. Check which one your notification describes.

## Adding It Digitally

1. Take a fresh photo against a plain light wall.
2. Open [Add Name & Date on Photo](/tools/add-name-date-on-photo), or the page for your exam in the [exam directory](/tools#exam-directory) — exams that commonly need it have the option ready.
3. Enter your name exactly as in your application and the date the photo was taken.
4. Choose **"strip below the photo"** so your face is not covered.
5. Crop, download, and check that the text is readable and the size is inside the KB range.

The tool makes the photo area slightly shorter so the final image is still the exact pixel size required, with the strip included.

## Common Mistakes

- **Using today's date instead of the photo date.** If you took the photo two weeks ago, use that date.
- **Text over the face or chin.** Verifiers may reject a photo where the text hides any part of the face.
- **Tiny or light text.** At 200 pixels wide, thin grey text becomes unreadable. Use bold, dark text.
- **Different name spelling.** Match the name in your application form, including initials.
- **Editing only one copy.** If the exam also needs a printed photo (for example on an admit card or at counselling), use the same photo with the same name and date.
- **Adding the date when the exam does not ask for it.** Extra text can itself be a reason for rejection on some portals. Only add it when your notification asks.

## Handwritten Versions

If the notification asks for handwriting, print the photo or hold a slate, write clearly in black marker in capital letters, and photograph it in good light. Keep the slate below your chin so your face stays fully visible.

## Keep the Original

Save the original photo without text. If a later stage — document verification, counselling or a different exam — asks for the photo without a name and date, you can make a clean copy without taking a new photo.
`,
  },
];

export function getGuideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

export function getGuidesByCategory(category: string): Guide[] {
  return GUIDES.filter((guide) => guide.category === category);
}

export function getGuidesByExam(examId: string): Guide[] {
  return GUIDES.filter((guide) => guide.relatedExams.includes(examId));
}

export function getGuidesForExams(examIds: readonly string[]): Guide[] {
  const examIdSet = new Set(examIds);
  return GUIDES.filter((guide) =>
    guide.relatedExams.some((examId) => examIdSet.has(examId))
  );
}

export function getAllGuides(): Guide[] {
  return GUIDES;
}

export function getGuideStaticParams() {
  return GUIDES.map((guide) => ({
    slug: guide.slug,
  }));
}
