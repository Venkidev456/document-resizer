export interface Guide {
  slug: string;
  title: string;
  description: string;
  category: 'comparison' | 'exam-specific' | 'technique' | 'guidance';
  relatedExams: string[]; // exam IDs
  content?: string;
}

export const GUIDES: Guide[] = [
  {
    slug: 'passport-vs-exam-photo',
    title: 'Passport vs. Exam Photo: What\'s the Difference?',
    description: 'Understand the key differences between passport photos and exam portal photos, including DPI, dimensions, and submission format.',
    category: 'comparison',
    relatedExams: ['upsc', 'ssc-cgl', 'neet-ug', 'jee-main'],
    content: `# Passport vs. Exam Photo: What's the Difference?

When applying for government exams or educational institutions, passport photos and exam portal photos are different.

Exam portals have very specific, strict requirements that differ significantly from passport photos. Key differences include:

- Passport photos: 300 DPI, flexible format
- Exam photos: 72 DPI, specific dimensions, strict file size limits
- Passport aspect ratio: 4:5 standard
- Exam aspect ratio: varies by exam (4:5, 1:1, 3:4, or others)

## Why the DPI Confusion?

A passport photo's 300 DPI refers to print density. Exam portals don't print photos; they validate at screen resolution (72 DPI). This is why a 300 DPI photo often exceeds portal dimensions.

## When to Use This Tool

If your exam portal requires specific dimensions and file size limits, use kbsnap.in to resize and compress your photo to the exact spec.
`,
  },
  {
    slug: 'photo-rejection-reasons',
    title: 'Why Was My Exam Photo Rejected? 10 Common Reasons',
    description: 'The 10 most common reasons exam portals reject photos — and how to avoid them.',
    category: 'guidance',
    relatedExams: ['ssc-cgl', 'neet-ug', 'upsc', 'ibps'],
    content: `# Why Was My Exam Photo Rejected? 10 Common Reasons

Exam portals reject photos for specific, predictable reasons. Here are the 10 most common causes and how to fix them.

## Universal Rejection Reasons (All Exams)

1. **Wrong Dimensions (Most Common)**
   - Exam asks for 275×354px, you submit 413×531px → **Rejected**
   - Solution: Use a tool like kbsnap.in that crops to the exact target dimensions before upload.

2. **File Size Out of Range**
   - Exam allows 20–50KB, you submit 150KB → **Rejected**
   - Solution: Compress via binary-search JPEG quality until the file size lands in the allowed range.

3. **Not a Real JPEG**
   - You rename a PNG as "photo.jpg" → Portal detects and **Rejects**
   - Solution: Always re-encode to a real JPEG, never just rename the extension.

4. **Orientation Wrong (Mobile Photos)**
   - iPhone photo uploads sideways or upside-down → **Rejected** at validation
   - Solution: Use a tool that fixes EXIF orientation automatically (createImageBitmap API).

5. **HEIC Format (iPhone Default)**
   - Modern iPhones save as HEIC; portal doesn't accept HEIC uploaded as ".heic" or renamed ".jpg" → **Rejected**
   - Solution: Convert HEIC to JPEG before upload, or use a tool with built-in HEIC decode.

6. **Face Not Centered or Visible**
   - Head too small, tilted, or partially cut off → **Rejected**
   - Solution: Reposition during the crop phase so your face fills the frame proportionally.

7. **Bad Lighting, Too Dark, or Too Bright**
   - Exam portal's contrast check fails → **Rejected**
   - Solution: Adjust brightness/contrast sliders before processing; signature-cleanup threshold slider for faint ink.

8. **Background Not Plain**
   - Exam portal expects white/light background, but you have a colored wall or shadows → **Rejected**
   - Solution: Retake the photo against a plain white or light wall in even daylight so there are no shadows behind you.

9. **Specs Drift (Notification Changed)**
   - Exam changed photo size rules between notifications, you used old specs → **Rejected**
   - Solution: Always verify against the current official notification before submitting.

10. **Glare, Glasses Reflection, or Obscured Eyes**
    - Portal's auto-validation flags the photo as unclear → **Rejected**
    - Solution: Retake without glasses (or remove glare in photo), or angle the camera to avoid reflection.

## Signature-Specific Rejection Reasons

- **Blue Ink (Some Exams):** RRB NTPC, for example, rejects blue ink in favor of black only.
- **Signature Too Light:** Faint ink fails contrast validation → use the signature-cleanup slider.
- **Signature Too Large:** Fills entire crop frame; portal expects margin → reposition during crop.
- **Multiple Signatures in One Image:** Some exams (such as UPSC) want the signature repeated three times in one image — sign three times on one sheet of paper, then scan and resize that single image.
- **Signature Frame Aspect Ratio Wrong:** Exam specifies 4:1 ratio (e.g., 400×200px), but you crop 1:1 → Rejected.

## How kbsnap.in Prevents These

- ✓ **Always crops to exact target pixels** (fixes #1)
- ✓ **Binary-search compresses to KB range** (fixes #2)
- ✓ **Always re-encodes to real JPEG** (fixes #3)
- ✓ **EXIF orientation automatic** (fixes #4)
- ✓ **HEIC decode built-in** (fixes #5)
- ✓ **Brightness/contrast sliders** (fixes #7)
- ✓ **Signature cleanup slider** (helps faint signatures)
- ✓ **Aspect ratio locked during crop** (fixes #6 and wrong signature ratios)
`,
  },
  {
    slug: 'ssc-signature-guidelines',
    title: 'SSC Signature Guidelines: The Date Rule',
    description: 'SSC exams (CGL, CHSL, GD, MTS) have a mandatory Date-of-Photo requirement. Learn what you need and how to add it.',
    category: 'exam-specific',
    relatedExams: ['ssc-cgl', 'ssc-chsl', 'ssc-gd', 'ssc-mts'],
    content: `# SSC Signature Guidelines: The Date Rule

## The #1 SSC Rejection Reason: Missing Date

**SSC is unique.** SSC CGL, CHSL, GD, and MTS have long required the date of photo to appear on the photo itself. Missing the date was one of the most common reasons SSC photos were rejected.

**2025 update:** recent SSC notices say the photograph is captured live through the online application or the mySSC app. If your application captures your photo live, you only need to upload the signature. Follow this guide when your form still asks you to upload a photo file, and always check the official SSC notice board (ssc.gov.in).

## What You Need

- **Photo dimensions:** varies (CGL: 275×354px, CHSL: 200×240px)
- **File size:** 20–50KB
- **Date format:** DD/MM/YYYY or DD-MM-YYYY, handwritten or printed in the corner
- **Ink:** Black ink preferred

## How to Add the Date

### Option 1: Handwrite Before Photographing
1. Print a small copy of your photo (4×5 cm).
2. Handwrite the date in the corner (black ink).
3. Photograph the printout with your phone.
4. Upload it to kbsnap.in and crop so the date stays inside the frame.

### Option 2: Add Digitally (kbsnap.in Method)
1. Upload your original photo (without date) on your exam page or the Add Name & Date on Photo tool.
2. Tick "Print name & date on photo".
3. Enter your name and the date the photo was taken — it is printed as DD/MM/YYYY.
4. Choose a white strip below the photo or text over the bottom of the photo.
5. Process and download.

## Dates Rejected by SSC Portals

- ❌ No date at all
- ❌ Date too light (fails contrast check)
- ❌ Date in wrong format (e.g., "September 5, 2026" instead of "05/09/2026")
- ❌ Date outside the photo frame (cut off during crop)
- ❌ Date upside down or rotated
`,
  },
  {
    slug: 'upsc-photo-resize',
    title: 'UPSC Photo Resize: Square, Slate Overlay, and Triple Signatures',
    description: 'UPSC uses a square photo (400×400px for civil services, 350×350px for NDA and CAPF) with optional name/date, plus three stacked signatures. Full guide to the UPSC spec.',
    category: 'exam-specific',
    relatedExams: ['upsc', 'upsc-nda', 'upsc-capf'],
    content: `# UPSC Photo Resize: Square, Overlay, and Triple Signatures

UPSC (IAS, IPS, and other civil services) has one of the most distinctive photo specs: a **square photo** with optional name & date slate overlay, and a unique **triple-signature requirement**.

## Photo Spec

- **Dimensions:** 400×400px for the Civil Services preset; 350×350px for UPSC NDA and CAPF (always a 1:1 square). Some notifications list 350×350px for civil services too — use the size in your current notification.
- **File size:** 20–300KB (one of the most generous limits)
- **Format:** JPEG
- **Special:** Optional slate overlay — your name and date of photo can be printed or handwritten on a card held in the photo, or added digitally before upload

## Name & Date Overlay Options

UPSC accepts four options:
1. **Name only** — candidate's name printed or handwritten
2. **Date only** — date of photo taken, in DD/MM/YYYY format
3. **Both name & date** — both printed/handwritten on a small card held in the corner
4. **No overlay** — plain portrait, also acceptable

### How to Add Name & Date in kbsnap.in

1. Open the Add Name & Date on Photo tool and set the square size from your notification (400×400px or 350×350px).
2. Tick "Print name & date on photo".
3. Enter your name and the date of photo, or leave either field empty to skip it.
4. Choose a white strip below the photo or text over the bottom of the photo.
5. Process and download.

## The Triple Signature Requirement

UPSC asks for your signature **three times in one image**. The signatures should look the same and be clearly readable.

### How to Submit

- Sign three times, one below the other, on a single sheet of plain white paper.
- Photograph or scan that sheet in good light.
- Upload the single image to kbsnap.in, crop it to the three signatures, and compress it to the KB limit in the notification.

## Why UPSC's Spec is Generous

UPSC's 300KB ceiling (vs. 50KB for SSC) reflects that its larger square photo holds more pixels than typical 275×354px portraits. You have plenty of room to add overlays and maintain image quality.
`,
  },
  {
    slug: 'rrb-photo-resize',
    title: 'RRB Photo Resize: Black Ink Only and Size Splits',
    description: 'RRB has three separate exams (ALP, NTPC, Group D) with different photo/signature specs. Learn the black-ink rule and avoid signature rejection.',
    category: 'exam-specific',
    relatedExams: ['rrb-alp', 'rrb-ntpc', 'rrb-group-d'],
    content: `# RRB Photo Resize: Black Ink Only and Size Splits

RRB (Railway Recruitment Board) runs three distinct exams with three different photo and signature specs. A critical rule: **RRB NTPC rejects blue ink signatures** (black ink only, starting 2026).

## Three RRB Exams, Three Specs

| Exam | Photo | Signature | Max KB |
|------|-------|-----------|--------|
| **RRB ALP** | 275×354px | 275×157px | 150KB |
| **RRB NTPC** | 240×240px (square) | 140×60px | 70KB |
| **RRB Group D** | 240×240px (square) | 140×60px | 50KB |

Note: NTPC and Group D use square photos (1:1), while ALP uses a portrait photo (3.5:4.5, the same shape as a 35×45mm passport photo).

## Black Ink Rule (NTPC & Group D)

From 2026 notifications: **Blue ink signatures are rejected.** Use only **black ink** when signing.

- ✓ Black ink (all ballpoints, gel pens with black ink)
- ❌ Blue ink (all shades rejected)
- ❌ Pencil (smudges, fades during scanning)

## Signature Size Warning

RRB's signature specs are quite small: 140×60px (width × height). If your signature is large or loopy, it may not fit properly in the crop frame.

**Solution:** When cropping your signature in kbsnap.in:
1. Position your entire signature within the outlined crop frame (140×60px).
2. If your signature is very large, retake it with smaller, more compact handwriting.
3. Let the tool resize to exactly 140×60px; don't try to pre-crop manually.

## File Size Pressure

RRB's KB ceilings are moderate to tight:
- ALP: up to 150KB (generous)
- NTPC/Group D: 50–70KB (moderate)

If your signature is dark/heavy ink on white paper, it compresses well. If it's light or faint, you might hit the ceiling.

**Tip:** Use the brightness/contrast sliders in kbsnap.in to darken faint signatures (improves compression).
`,
  },
  {
    slug: 'neet-jee-photo-guidelines',
    title: 'NEET & JEE Photo Guidelines: Postcard and Name & Date',
    description: 'NEET UG and JEE Main both require a name/date overlay. NEET UG also needs a separate 4×6 inch postcard. Learn what you need.',
    category: 'exam-specific',
    relatedExams: ['neet-ug', 'neet-pg', 'jee-main'],
    content: `# NEET & JEE Photo Guidelines: Postcard and Name & Date

NEET UG and JEE Main have a shared requirement that sets them apart: **your name and date of photo must appear on every submitted photo**, and NEET UG additionally requires a separate **4×6 inch postcard-size print version**.

NEET PG is run by a different body (NBEMS) and uses a different preset: a 350×450px photo and 350×150px signature, each 10–80KB.

## NEET UG Spec

- **Photo:** 275×354px
- **File size:** 10–200KB (wide range)
- **Date & Name:** Mandatory (digitally added or handwritten)
- **Postcard:** Must also submit a 4×6 inch (1200×1800px @ 300 DPI) postcard with the same photo, name, and date

## JEE Main Spec

- **Photo:** 275×354px
- **File size:** 10–200KB
- **Date & Name:** Mandatory
- **Postcard:** No postcard requirement (unique to NEET UG)

## How to Comply

### Step 1: Add Name & Date to Photo (kbsnap.in)

1. Upload your original photo on the NEET exam page.
2. Tick "Print name & date on photo".
3. Enter your full name and the date of photo (printed as DD/MM/YYYY).
4. The tool prints both on the photo before compressing.
5. Process to get your digital photo (275×354px, 10–200KB).

### Step 2: Postcard Photo (NEET Only)

1. Use the same photo, name, and date as your uploaded photo.
2. Get a 4×6 inch print made at a photo studio, or print it yourself at 300 DPI (1200×1800px).
3. Follow your current NEET information bulletin for how the postcard photo is submitted.

## Common Mistakes

- ❌ Submitting photo without name/date → **Rejected**
- ❌ Adding name/date in wrong format (e.g., "John Doe, 5/9/26" instead of legible, formatted text) → **Rejected**
- ❌ Postcard photo not matching portal photo → **Inconsistency flag** (exam body may contact you)
- ❌ Postcard dimensions wrong (using 8×10 instead of 4×6 inch) → **Printing error** when hall-ticket prints

## NEET Postcard Printing

Once you download the postcard:
1. **Print on standard 4×6 inch glossy photo paper** (available at any photo shop or Amazon).
2. Trim the margins if needed.
3. Bring one copy to your exam center (some NEET notifications make this optional; check your state notification).
4. Alternatively, some state portals accept a digital postcard submission alongside the photo.
`,
  },
  {
    slug: 'how-to-scan-signature',
    title: 'How to Scan a Signature Properly for Exam Upload',
    description: 'Get your signature right: hardware tips, lighting, and best practices for scanning or photographing signatures for exam portals.',
    category: 'technique',
    relatedExams: [],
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
    title: 'Taking Exam Photos at Home: Camera Settings and Lighting',
    description: 'Phone camera tips, background setup, lighting angles, and post-processing to get a photo that passes exam portal validation on the first try.',
    category: 'technique',
    relatedExams: [],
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
    title: 'IBPS & Bank Exam Uploads: Photo, Signature, Thumb and Declaration',
    description: 'IBPS, SBI and RBI forms ask for four documents. Exact sizes, how to write the handwritten declaration, thumb impression rules and the mistakes that get uploads rejected.',
    category: 'exam-specific',
    relatedExams: ['ibps', 'sbi-clerk', 'sbi-po', 'rbi-assistant'],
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
