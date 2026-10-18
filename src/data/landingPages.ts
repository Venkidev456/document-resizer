// Dedicated pages for high-intent exact-match queries (e.g. "resize image to 20kb").
// Each entry must carry genuinely distinct content.
import { NEW_TOOL_PAGES } from './newToolPages';

export interface LandingFaq {
  q: string;
  a: string;
}

export interface LandingLink {
  href: string;
  label: string;
  description: string;
}

export type LandingTool =
  | {
      kind: 'image';
      initialTarget: { width: number; height: number; targetKB: number };
      quickTargets: number[];
      presets?: { label: string; width: number; height: number; targetKB: number }[];
      presetsFromExams?: 'signature' | 'photo';
      preserveOriginalDimensions?: boolean;
      enableSignatureCleanup?: boolean;
      minTargetKB?: number;
      nameDateOverlay?: boolean;
      downloadName: string;
    }
  | { kind: 'pdf'; initialTargetKB: number }
  | { kind: 'images-to-pdf'; initialMaxKB: number }
  | { kind: 'photo-signature-joiner' }
  | { kind: 'passport-photo' }
  | { kind: 'merge-pdf'; initialMaxKB: number | null }
  | { kind: 'pdf-to-jpg'; initialMaxKB: number | null; format?: 'jpeg' | 'png' }
  | { kind: 'image-convert'; output: 'jpeg' | 'png' | 'webp'; inputLabel: string; initialMaxKB?: number }
  | { kind: 'resize-image' }
  | { kind: 'watermark' };

export interface LandingPage {
  slug: string;
  breadcrumb: string;
  title: string;
  description: string;
  keywords: string[];
  h1: string;
  intro: string;
  tool: LandingTool;
  toolNote?: string;
  why: { heading: string; paragraphs: string[] };
  /** Extra long-form sections rendered after `why` (original text, 250+ words). */
  guide?: { heading: string; paragraphs: string[] }[];
  table?: {
    heading: string;
    headers: string[];
    rows: string[][];
    caption?: string;
    // When set, rows are generated from `examIds` using these document columns.
    examColumns?: ('photo' | 'signature')[];
  };
  examIds?: string[];
  steps: string[];
  tips: { heading: string; items: string[] };
  /** What to try when the tool cannot reach the target, each linking to the tool or guide that helps. */
  fixes?: { heading: string; items: LandingLink[] };
  faq: LandingFaq[];
  related: LandingLink[];
  /** Date this page's content was last edited (YYYY-MM-DD), used as the sitemap lastmod. */
  updated?: string;
}

const IMAGE_RELATED: LandingLink[] = [
  { href: '/tools/resize-image-to-10kb', label: 'Resize image to 10KB', description: 'Tiny signature and thumb slots.' },
  { href: '/tools/signature-resize-10kb-to-20kb', label: 'Signature resize 10KB–20KB', description: 'For signatures and small photo slots.' },
  { href: '/tools/resize-image-to-50kb', label: 'Resize image to 50KB', description: 'The most common exam photo limit.' },
  { href: '/tools/resize-image-to-100kb', label: 'Resize image to 100KB', description: 'For certificates and larger photos.' },
  { href: '/tools/resize-image-to-200kb', label: 'Resize image to 200KB', description: 'Scans and high-quality photos.' },
  { href: '/tools/signature-resize-10kb-to-20kb', label: 'Signature resize 10KB–20KB', description: 'Hit both the minimum and maximum.' },
  { href: '/tools/resize-image-to-kb', label: 'Resize image in KB (any size)', description: 'Any KB limit and pixel size.' },
  { href: '/tools/image-compressor', label: 'Image compressor (bulk)', description: 'Compress up to 20 images at once, download as ZIP.' },
];

const PDF_RELATED: LandingLink[] = [
  { href: '/tools/compress-pdf-to-100kb', label: 'Compress PDF to 100KB', description: 'Strict certificate and marksheet limits.' },
  { href: '/tools/compress-pdf-to-200kb', label: 'Compress PDF to 200KB', description: 'Multi-page documents with a 200KB cap.' },
  { href: '/tools/compress-pdf-to-300kb', label: 'Compress PDF to 300KB', description: 'Longer scans and combined documents.' },
  { href: '/tools/compress-pdf', label: 'Compress PDF (custom size)', description: 'Choose any target size.' },
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Turn photos or scans into a PDF with a KB limit.' },
  { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Combine several PDFs and images into one file.' },
  { href: '/tools/pdf-to-jpg', label: 'PDF to JPG', description: 'Portal wants JPG? Convert pages to images.' },
];

const JPG_PDF_RELATED: LandingLink[] = [
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF converter (any size)', description: 'No size limit, A4, Letter, or image size.' },
  { href: '/tools/compress-pdf-to-200kb', label: 'Compress PDF to 200KB', description: 'Already have a PDF? Shrink it instead.' },
  { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Add existing PDFs to your images in one file.' },
];

const without = (links: LandingLink[], slug: string) => links.filter((l) => l.href !== `/tools/${slug}`);

const CONVERTER_RELATED: LandingLink[] = [
  { href: '/tools/heic-to-jpg', label: 'HEIC to JPG', description: 'Convert iPhone photos to JPG.' },
  { href: '/tools/png-to-jpg', label: 'PNG to JPG', description: 'Smaller files from screenshots and scans.' },
  { href: '/tools/jpg-to-png', label: 'JPG to PNG', description: 'Lossless PNG copies of JPG images.' },
  { href: '/tools/webp-to-jpg', label: 'WebP to JPG', description: 'Make downloaded WebP images upload-friendly.' },
  { href: '/tools/webp-to-png', label: 'WebP to PNG', description: 'Lossless PNG that keeps transparent areas.' },
  { href: '/tools/jpg-to-webp', label: 'JPG to WebP', description: 'Smaller images for websites and apps.' },
  { href: '/tools/image-compressor', label: 'Image Compressor', description: 'Compress any image to a KB limit.' },
];

const PRIVACY_FAQ: LandingFaq = {
  q: 'Are my images uploaded?',
  a: 'No. Images are converted by your browser on your device and never sent to KbSnap or anyone else.',
};

const CONVERTER_PAGES: LandingPage[] = [
  {
    slug: 'heic-to-jpg',
    breadcrumb: 'HEIC to JPG',
    title: 'HEIC to JPG Converter — iPhone Photos in Batch | KbSnap',
    updated: '2026-10-09',
    description:
      'Convert iPhone HEIC photos to JPG in your browser — up to 20 at once, with correct rotation. Download one by one or as a ZIP. Free, private, nothing uploaded.',
    keywords: ['heic to jpg', 'heic to jpg converter', 'convert heic to jpg', 'iphone photo to jpg', 'heif to jpg'],
    h1: 'HEIC to JPG Converter',
    intro:
      'iPhones save photos as HEIC, which most government portals and Windows apps can’t open. Add your HEIC photos and get standard JPGs that upload anywhere.',
    tool: { kind: 'image-convert', output: 'jpeg', inputLabel: 'HEIC' },
    toolNote: 'Conversion runs on your device, so large batches may take a few seconds per photo on older phones.',
    why: {
      heading: 'Why HEIC photos get rejected',
      paragraphs: [
        'HEIC (High Efficiency Image Container) keeps iPhone photos small, but exam, bank and government upload forms usually accept only JPG or JPEG. Uploading a HEIC file often fails or shows “invalid format”.',
        'KbSnap decodes HEIC in the browser, applies the photo’s rotation, and saves a JPG at the quality you choose. You can also cap the size in KB when a form has a limit.',
      ],
    },
    steps: [
      'Choose one or more HEIC photos (from Files or Photos on iPhone).',
      'Keep Quality at 90%, or switch to Max file size for a KB limit.',
      'Press Convert.',
      'Download each JPG, or all of them as a ZIP.',
    ],
    tips: {
      heading: 'Tips for iPhone photos',
      items: [
        'To stop HEIC in future, set Settings → Camera → Formats → Most Compatible.',
        'Sharing by Mail or AirDrop sometimes converts to JPG — but not always.',
        'For exam forms that need exact pixels, use Resize Image in KB after converting.',
        'Live Photos convert to a still JPG.',
      ],
    },
    faq: [
      { q: 'How do I convert HEIC to JPG on iPhone?', a: 'Open this page in Safari, tap Choose HEIC images, pick your photos, then tap Convert and Download.' },
      { q: 'Does converting reduce quality?', a: 'At 90% quality the difference is not visible. Lower it only when you need smaller files.' },
      { q: 'Can I convert HEIC to JPG under 50KB?', a: 'Yes. Switch to Max file size and pick 50KB, or use the HEIC to JPG under 50KB page.' },
      { q: 'Will the photo be rotated correctly?', a: 'Yes. The orientation stored in the photo is applied before saving the JPG.' },
      { q: 'How many photos can I convert at once?', a: 'Up to 20 photos, 20MB each.' },
      PRIVACY_FAQ,
    ],
    related: without(CONVERTER_RELATED, 'heic-to-jpg'),
  },
  {
    slug: 'heic-to-jpg-under-50kb',
    breadcrumb: 'HEIC to JPG Under 50KB',
    title: 'HEIC to JPG Under 50KB — iPhone Photo for Forms | KbSnap',
    description:
      'Convert an iPhone HEIC photo straight to a JPG under 50KB for exam and job application uploads. Keeps the picture sharp. Free, runs in your browser.',
    keywords: ['heic to jpg under 50kb', 'heic to jpg 50kb', 'iphone photo to 50kb', 'convert heic to jpg below 50kb', 'iphone photo size reduce 50kb'],
    h1: 'HEIC to JPG Under 50KB',
    intro:
      'Took your photo on an iPhone? Convert it from HEIC to a JPG under 50KB in one step — no separate converter and compressor needed.',
    tool: { kind: 'image-convert', output: 'jpeg', inputLabel: 'HEIC', initialMaxKB: 50 },
    toolNote: 'If the form also asks for exact pixels (for example 200×230), use Resize Image to 50KB, which lets you crop.',
    why: {
      heading: 'From a 2MB iPhone photo to 50KB',
      paragraphs: [
        'An iPhone HEIC photo is usually 1–3MB at 12 megapixels. Most exam portals cap the photo at 50KB and reject HEIC outright.',
        'KbSnap converts to JPG and searches for the highest quality that fits 50KB. If quality alone is not enough, it reduces the dimensions gradually, so the face stays clear rather than blocky.',
      ],
    },
    steps: [
      'Choose your HEIC photo.',
      'Keep 50KB selected (or pick another limit).',
      'Press Convert and check the size shown.',
      'Download the JPG and upload it to the form.',
    ],
    tips: {
      heading: 'Better photos at 50KB',
      items: [
        'Shoot against a plain light wall — busy backgrounds use up bytes.',
        'Avoid night-mode photos; the grain compresses poorly.',
        'Check the portal’s minimum size too — some reject files under 10KB or 20KB.',
        'Use Resize Image to 50KB when the form lists exact pixel dimensions.',
      ],
    },
    faq: [
      { q: 'How do I reduce an iPhone photo to 50KB?', a: 'Choose the HEIC photo here, keep 50KB selected, and press Convert. You get a JPG under 50KB.' },
      { q: 'Why not just email the photo to myself?', a: 'Email may convert to JPG but rarely gets under 50KB, and it sends your photo to a mail server.' },
      { q: 'Will the face stay clear?', a: 'Yes for normal portraits. KbSnap lowers quality first and reduces pixels only if needed.' },
      { q: 'Can I get exact pixel dimensions?', a: 'Use Resize Image to 50KB for exact width and height with cropping.' },
      { q: 'Does it work with Android photos too?', a: 'Yes. JPG, PNG and WebP photos are also accepted and saved as JPG under 50KB.' },
      PRIVACY_FAQ,
    ],
    related: [
      { href: '/tools/resize-image-to-50kb', label: 'Resize image to 50KB', description: 'Crop to exact pixels for exam photos.' },
      { href: '/tools/resize-image-to-kb', label: 'Resize image in KB', description: 'Set exact pixels and a custom file limit.' },
      { href: '/tools/image-compressor', label: 'Image compressor', description: 'Compress multiple images before upload.' },
    ],
  },
  {
    slug: 'png-to-jpg',
    breadcrumb: 'PNG to JPG',
    title: 'PNG to JPG Online Free — Batch, No Upload | KbSnap',
    updated: '2026-10-09',
    description:
      'Convert PNG images and screenshots to JPG — usually much smaller. Transparent areas become white. Up to 20 files at once, ZIP download, nothing uploaded.',
    keywords: ['png to jpg', 'png to jpg converter', 'convert png to jpg', 'png to jpeg', 'screenshot to jpg'],
    h1: 'PNG to JPG Converter',
    intro:
      'Many forms accept only JPG, and PNG photos are often several MB. Convert PNGs to compact JPGs, with transparent backgrounds filled white.',
    tool: { kind: 'image-convert', output: 'jpeg', inputLabel: 'PNG' },
    why: {
      heading: 'When to convert PNG to JPG',
      paragraphs: [
        'PNG is lossless, which makes photos and scans very large. JPG uses lossy compression tuned for photos, so the same picture is typically a fraction of the size with no visible difference at high quality.',
        'JPG has no transparency. KbSnap paints transparent areas white — what forms usually expect — instead of the black background some converters produce.',
      ],
    },
    steps: [
      'Choose PNG files (screenshots, scans or exported images).',
      'Keep Quality at 90%, or set a maximum file size.',
      'Press Convert and compare before and after.',
      'Download the JPGs one by one or as a ZIP.',
    ],
    tips: {
      heading: 'Tips',
      items: [
        'Screenshots with small text look best at 85–95% quality.',
        'Logos and line art may stay sharper as PNG — compare before downloading.',
        'Use Max file size when a form gives a KB limit.',
        'Transparent backgrounds become white.',
      ],
    },
    faq: [
      { q: 'Will PNG to JPG lose quality?', a: 'Slightly, but at 90% quality it is not visible for photos and scans.' },
      { q: 'What happens to transparent backgrounds?', a: 'They become white, because JPG cannot store transparency.' },
      { q: 'How much smaller will the file be?', a: 'For photos and scans, JPG is usually several times smaller. The exact saving is shown for each file.' },
      { q: 'Can I convert many PNGs at once?', a: 'Yes, up to 20 files, then download them as a ZIP.' },
      { q: 'Can I set a KB limit?', a: 'Yes. Switch to Max file size and pick 50KB, 100KB or a custom size.' },
      PRIVACY_FAQ,
    ],
    related: without(CONVERTER_RELATED, 'png-to-jpg'),
  },
  {
    slug: 'jpg-to-png',
    breadcrumb: 'JPG to PNG',
    title: 'JPG to PNG Converter Online Free — No Upload | KbSnap',
    description:
      'Convert JPG or JPEG images to PNG in your browser. Lossless output for editing or portals that require PNG. Up to 20 files at once, ZIP download, free.',
    keywords: ['jpg to png', 'jpg to png converter', 'convert jpg to png', 'jpeg to png', 'image to png'],
    h1: 'JPG to PNG Converter',
    intro:
      'Need a PNG for an application portal, a design tool or further editing? Convert JPGs to lossless PNG files in seconds, right on your device.',
    tool: { kind: 'image-convert', output: 'png', inputLabel: 'JPG' },
    toolNote: 'PNG files are larger than JPGs. If a form has a KB limit, JPG is usually the better choice.',
    why: {
      heading: 'JPG vs PNG',
      paragraphs: [
        'PNG stores every pixel without loss, so edits and re-saves never add blur or artefacts. That is why some editors and portals ask for PNG.',
        'Converting a JPG to PNG does not bring back detail already lost in the JPG — it only stops further loss. Expect the PNG to be larger than the original JPG.',
      ],
    },
    steps: [
      'Choose one or more JPG images.',
      'Press Convert to PNG.',
      'Check the preview.',
      'Download each PNG or all of them as a ZIP.',
    ],
    tips: {
      heading: 'Tips',
      items: [
        'Use PNG for images you will edit again.',
        'Keep JPG for photos you only need to upload or share.',
        'Converting does not add a transparent background.',
        'Reduce Maximum width/height if the PNG is too large.',
      ],
    },
    faq: [
      { q: 'Does converting JPG to PNG improve quality?', a: 'No. It keeps the current quality and prevents further loss, but cannot restore detail.' },
      { q: 'Why is my PNG bigger than the JPG?', a: 'PNG is lossless, so it stores far more data. That is normal.' },
      { q: 'Can I make the background transparent?', a: 'No. Converting keeps the existing background.' },
      { q: 'Can I convert several JPGs at once?', a: 'Yes, up to 20 files, downloaded individually or as a ZIP.' },
      { q: 'Can I make the PNG smaller?', a: 'Choose a smaller Maximum width/height. For much smaller files, keep JPG instead.' },
      PRIVACY_FAQ,
    ],
    related: without(CONVERTER_RELATED, 'jpg-to-png'),
  },
  {
    slug: 'webp-to-jpg',
    breadcrumb: 'WebP to JPG',
    title: 'WebP to JPG Converter Online Free — No Upload | KbSnap',
    description:
      'Convert WebP images saved from websites and WhatsApp into JPG for forms and apps that reject WebP. Batch conversion, ZIP download, runs in your browser.',
    keywords: ['webp to jpg', 'webp to jpg converter', 'convert webp to jpg', 'webp to jpeg', 'webp image to jpg'],
    h1: 'WebP to JPG Converter',
    intro:
      'Images saved from websites are often WebP, which many upload forms and older apps don’t accept. Convert them to regular JPGs in seconds.',
    tool: { kind: 'image-convert', output: 'jpeg', inputLabel: 'WebP' },
    why: {
      heading: 'Why convert WebP?',
      paragraphs: [
        'WebP is a modern web format that keeps images small, and browsers use it heavily. But government portals, office software and some phones still expect JPG.',
        'KbSnap decodes the WebP locally and saves a JPG at the quality you choose. Transparent WebP areas are filled white.',
      ],
    },
    steps: [
      'Choose WebP images.',
      'Keep Quality at 90% or set a maximum size in KB.',
      'Press Convert.',
      'Download the JPGs one by one or as a ZIP.',
    ],
    tips: {
      heading: 'Tips',
      items: [
        'Images saved from websites may be small — check the pixel size before using them in a form.',
        'Animated WebP converts to a still image.',
        'Transparent areas become white.',
        'Use Max file size for portals with a KB limit.',
      ],
    },
    faq: [
      { q: 'How do I convert WebP to JPG?', a: 'Choose the WebP files here, press Convert, and download the JPGs.' },
      { q: 'Will the JPG be bigger?', a: 'Often slightly, because WebP compresses more efficiently. Lower the quality or set a KB limit if needed.' },
      { q: 'Does it work with animated WebP?', a: 'Only a single still frame is saved.' },
      { q: 'Can I convert WebP to PNG?', a: 'Yes. Use the WebP to PNG converter, which keeps transparent areas and saves lossless PNG files.' },
      { q: 'How many files at once?', a: 'Up to 20 images, 20MB each.' },
      PRIVACY_FAQ,
    ],
    related: without(CONVERTER_RELATED, 'webp-to-jpg'),
  },
];

export const LANDING_PAGES: LandingPage[] = [
  {
    slug: 'resize-image-to-20kb',
    breadcrumb: 'Resize Image to 20KB',
    title: 'Resize Image to 20KB Online Free — Photo or Signature',
    updated: '2026-10-09',
    description:
      'Resize and compress a JPG, PNG, or HEIC image to under 20KB in your browser. Ideal for exam signatures and small photo slots. Free, no signup, nothing uploaded.',
    keywords: ['resize image to 20kb', 'compress image to 20kb', 'photo to 20kb', 'jpg to 20kb', 'image 20kb online'],
    h1: 'Resize Image to 20KB Online',
    intro:
      'Choose an image, keep 20KB selected, and download a JPG that stays under the limit. Processing happens on your device, so your photo is never sent to a server.',
    tool: {
      kind: 'image',
      initialTarget: { width: 400, height: 400, targetKB: 20 },
      quickTargets: [20, 50, 100],
      preserveOriginalDimensions: true,
      downloadName: 'kbsnap-20kb',
    },
    why: {
      heading: 'When do you need an image under 20KB?',
      paragraphs: [
        'A 20KB limit is most common for signature uploads on government recruitment and exam forms, and for small photo fields on older portals. Some forms also set a minimum, such as 10KB, so a file that is too small can be rejected too.',
        '20KB holds very little detail. A 4000×3000 phone photo cannot look sharp at 20KB, so the best results come from reducing the pixel size first. KbSnap searches for the highest JPEG quality that still fits under 20KB at the dimensions you choose.',
      ],
    },
    table: {
      heading: 'Suggested pixel sizes for a clear 20KB JPG',
      headers: ['Image type', 'Suggested size', 'Why'],
      rows: [
        ['Signature', '140×60 to 350×150 px', 'Mostly white background, compresses very well'],
        ['Small passport-style photo', '200×230 to 300×400 px', 'Face stays recognisable under 20KB'],
        ['Full-size photo', 'Reduce to 600 px wide or less', 'Large images lose too much detail at 20KB'],
      ],
      caption: 'Always use the exact pixel size your form specifies if it gives one.',
    },
    steps: [
      'Upload a JPG, PNG, WebP, or iPhone HEIC image.',
      'Keep the 20KB target selected, or enter a different maximum.',
      'Set width and height in pixels if your form requires specific dimensions, and adjust the crop.',
      'Process the image and check the actual KB size shown before downloading.',
    ],
    tips: {
      heading: 'Tips for a sharper 20KB image',
      items: [
        'Crop away empty background before compressing — fewer pixels means more quality per KB.',
        'For signatures, turn on a clean white background so paper texture does not waste bytes.',
        'Photograph in daylight; noisy low-light photos compress poorly.',
        'Do not re-open and re-save the JPG in another app — that can push it over 20KB again.',
      ],
    },
    faq: [
      { q: 'How do I reduce a photo to 20KB without losing too much quality?', a: 'Reduce the pixel dimensions to what your form needs, crop away empty space, then let KbSnap pick the highest JPEG quality that fits under 20KB.' },
      { q: 'Will the file be exactly 20KB?', a: 'JPEG sizes change in steps, so the result is usually a little under 20KB rather than exactly 20KB. The actual size is shown before download.' },
      { q: 'Can I convert a PNG or HEIC image to a 20KB JPG?', a: 'Yes. PNG, WebP, and iPhone HEIC images are converted to JPG and compressed to your 20KB limit.' },
      { q: 'My form needs between 10KB and 20KB. What should I use?', a: 'Use the signature 10KB–20KB tool, which enforces both the minimum and the maximum so the file is not rejected for being too small.' },
      { q: 'Are my images uploaded?', a: 'No. Resizing and compression run locally in your browser, and the image never leaves your device.' },
      { q: 'Does this work on a phone?', a: 'Yes. Tap to choose a photo from your gallery or camera on Android and iPhone.' },
    ],
    related: without(IMAGE_RELATED, 'resize-image-to-20kb'),
  },
  {
    slug: 'resize-image-to-50kb',
    breadcrumb: 'Resize Image to 50KB',
    title: 'Resize Image to 50KB Online Free — Exact Exam Photo Size',
    updated: '2026-10-09',
    description:
      'Compress a photo to under 50KB for exam and job application forms. Set exact pixels, crop, and download a JPG in your browser. Free, private, no signup.',
    keywords: ['resize image to 50kb', 'compress photo to 50kb', 'photo size 50kb', 'jpg to 50kb', 'reduce image to 50kb'],
    h1: 'Resize Image to 50KB Online',
    intro:
      'Upload a photo, keep the 50KB target, and download a JPG sized for your application form. Everything runs in your browser.',
    tool: {
      kind: 'image',
      initialTarget: { width: 600, height: 600, targetKB: 50 },
      quickTargets: [20, 50, 100],
      preserveOriginalDimensions: true,
      downloadName: 'kbsnap-50kb',
    },
    why: {
      heading: 'Why 50KB is the most common photo limit',
      paragraphs: [
        'Many Indian recruitment and exam portals ask for a photograph between 20KB and 50KB or 10KB and 50KB. It is small enough for fast uploads on slow connections but still large enough for a clear face.',
        'At 50KB you can keep good quality at typical exam photo sizes such as 200×230 px or 350×450 px. If your form lists a minimum as well, make sure the result is above it — targeting roughly the middle of the range is safest.',
      ],
    },
    table: {
      heading: 'What fits well in 50KB',
      headers: ['Image type', 'Suggested size', 'Expected quality'],
      rows: [
        ['Passport-style exam photo', '200×230 to 413×531 px', 'Sharp, natural skin tones'],
        ['Signature', 'Up to 350×150 px', 'Very clear — often more than needed'],
        ['Scanned ID card or small document', 'Up to 800 px wide', 'Readable text'],
      ],
      caption: 'Check the official notification for the exact size your form requires.',
    },
    steps: [
      'Upload a JPG, PNG, WebP, or HEIC photo.',
      'Keep 50KB selected, or type the maximum your form allows.',
      'Enter the required width and height in pixels, then position the crop.',
      'Process, confirm the KB size, and download the JPG.',
    ],
    tips: {
      heading: 'Tips for exam photos under 50KB',
      items: [
        'Use a plain white or light background and even lighting on your face.',
        'Keep your face centred and fill most of the frame — avoid large empty areas.',
        'Remove glasses glare and caps unless your notification allows them.',
        'If the portal also sets a minimum (for example 20KB), avoid very small pixel sizes.',
      ],
    },
    faq: [
      { q: 'How can I make my photo less than 50KB?', a: 'Upload it, keep the 50KB target, set the pixel size your form needs, and process. KbSnap compresses to the highest quality that fits.' },
      { q: 'What pixel size should a 50KB exam photo be?', a: 'It depends on the exam. Common sizes include 200×230 px and 413×531 px. Use the exact size in your notification, or check the exam pages on KbSnap.' },
      { q: 'My photo is already under 50KB but the form rejects it. Why?', a: 'Forms also check pixel dimensions, format, and sometimes a minimum KB. Make sure all of them match, not just the maximum size.' },
      { q: 'Can I resize a photo taken on an iPhone?', a: 'Yes. HEIC photos are converted to JPG automatically and orientation is corrected.' },
      { q: 'Is this free?', a: 'Yes, with no signup, no watermark, and no daily limit.' },
      { q: 'Is my photo uploaded?', a: 'No. All processing happens on your device.' },
    ],
    related: without(IMAGE_RELATED, 'resize-image-to-50kb'),
  },
  {
    slug: 'resize-image-to-100kb',
    breadcrumb: 'Resize Image to 100KB',
    title: 'Resize Image to 100KB Online Free — Photos & ID Proofs',
    updated: '2026-10-09',
    description:
      'Reduce a photo or scanned document to under 100KB for online forms. Keep text readable, set exact pixels, and download a JPG. Free and private.',
    keywords: ['resize image to 100kb', 'compress image to 100kb', 'photo to 100kb', 'reduce image size to 100kb', 'jpg 100kb'],
    h1: 'Resize Image to 100KB Online',
    intro:
      'Compress a photo, certificate scan, or ID card image to under 100KB without installing anything. Your file stays on your device.',
    tool: {
      kind: 'image',
      initialTarget: { width: 1000, height: 1000, targetKB: 100 },
      quickTargets: [50, 100, 200],
      preserveOriginalDimensions: true,
      downloadName: 'kbsnap-100kb',
    },
    why: {
      heading: 'What a 100KB limit is used for',
      paragraphs: [
        '100KB limits are common for scanned documents such as caste certificates, category certificates, ID proofs, and marksheets uploaded as images, and for photos on some university and state portals.',
        'For documents, readable text matters more than colour detail. Scanning or photographing flat, in good light, and keeping the width around 1000–1200 px usually gives clear text under 100KB.',
      ],
    },
    table: {
      heading: 'Recommended sizes for 100KB uploads',
      headers: ['Upload type', 'Suggested width', 'Notes'],
      rows: [
        ['Certificate or marksheet scan', '1000–1200 px', 'Crop to the paper edges first'],
        ['ID card (front or back)', '800–1000 px', 'Keep all four corners visible'],
        ['Photograph', 'Up to 1000 px', 'Very good quality at 100KB'],
      ],
      caption: 'If the form asks for a PDF instead of an image, use JPG to PDF or Compress PDF.',
    },
    steps: [
      'Upload your photo or scan (JPG, PNG, WebP, or HEIC).',
      'Choose 100KB, or type the exact limit from your form.',
      'Crop to the document edges and set width and height if required.',
      'Process and verify the KB size and dimensions, then download.',
    ],
    tips: {
      heading: 'Tips for readable documents under 100KB',
      items: [
        'Place the document on a dark, flat surface and shoot from directly above.',
        'Avoid shadows from your phone or hand across the paper.',
        'Crop tightly to the page — the background wastes file size.',
        'Increase contrast slightly if faint text becomes hard to read.',
      ],
    },
    faq: [
      { q: 'How do I compress a scanned certificate to 100KB?', a: 'Upload the scan, crop to the page edges, keep the width around 1000–1200 px, and compress to 100KB. Check that the text is still readable before downloading.' },
      { q: 'Should I upload a JPG or a PDF?', a: 'Use whatever format the form asks for. If it needs a PDF, convert with JPG to PDF or compress an existing PDF with Compress PDF to 100KB.' },
      { q: 'Will my text become blurry?', a: 'At 100KB text usually stays clear if the image is not much wider than 1200 px. Reduce width rather than quality if you need a smaller file.' },
      { q: 'Can I resize several documents at once?', a: 'This tool handles one image at a time so you can check each result before uploading.' },
      { q: 'Is my document uploaded anywhere?', a: 'No. Processing happens entirely in your browser.' },
      { q: 'Does it work on mobile?', a: 'Yes, on Android and iPhone browsers.' },
    ],
    related: [
      ...without(IMAGE_RELATED, 'resize-image-to-100kb'),
      { href: '/tools/compress-pdf-to-100kb', label: 'Compress PDF to 100KB', description: 'When the form needs a PDF instead.' },
    ],
  },
  {
    slug: 'signature-resize-10kb-to-20kb',
    breadcrumb: 'Signature Resize 10KB to 20KB',
    title: 'Signature Resize 10KB to 20KB — Minimum Enforced | KbSnap',
    updated: '2026-10-09',
    description:
      'Portal says the signature must be 10–20KB? Get a JPG inside both limits: the 10KB minimum is enforced and paper shadows are cleaned. Free, no upload.',
    keywords: ['signature resize 10kb to 20kb', 'signature 10 to 20 kb', 'resize signature 20kb', 'signature size 10kb 20kb', 'signature compressor'],
    h1: 'Signature Resize 10KB to 20KB',
    intro:
      'Many forms reject a signature that is under 10KB as well as one over 20KB. This tool targets both limits, cleans the paper background, and shows a pass/fail check before you download.',
    tool: {
      kind: 'image',
      initialTarget: { width: 140, height: 60, targetKB: 20 },
      quickTargets: [20, 30, 50],
      presets: [
        { label: 'Small signature', width: 140, height: 60, targetKB: 20 },
        { label: 'Medium signature', width: 280, height: 120, targetKB: 20 },
        { label: 'Wide signature', width: 350, height: 150, targetKB: 20 },
      ],
      enableSignatureCleanup: true,
      minTargetKB: 10,
      downloadName: 'kbsnap-signature',
    },
    toolNote: 'The minimum of 10KB is enforced automatically. Change the pixel size to match your form.',
    why: {
      heading: 'Why forms ask for a signature between 10KB and 20KB',
      paragraphs: [
        'Recruitment portals set a maximum to keep uploads fast and a minimum so the signature is not a tiny, unreadable image. SSC instructions, for example, list "miniature" signatures as a common rejection reason and ask that the signature fills most of the box.',
        'A signature is mostly white paper, so it compresses easily below 10KB. That is why a plain "compress to 20KB" tool can produce a file that is too small. Targeting the 10–20KB range — ideally around 12–18KB — avoids both problems.',
      ],
    },
    table: {
      heading: 'Signature specs on popular exam pages',
      headers: ['Exam', 'Signature (pixels · size)'],
      rows: [],
      examColumns: ['signature'],
      caption: 'Values from KbSnap exam pages. Always confirm with the current official notification.',
    },
    examIds: ['ssc-cgl', 'ssc-chsl', 'ssc-gd', 'ibps', 'sbi-clerk', 'sbi-po'],
    steps: [
      'Sign on plain white paper in the ink colour your form asks for (black is the safest choice) and take a clear photo or scan.',
      'Upload it and choose a preset or type the pixel size from your form.',
      'Crop tightly so the signature fills most of the box, and keep background cleanup on.',
      'Process and confirm the result is between 10KB and 20KB, then download the JPG.',
    ],
    tips: {
      heading: 'Why signatures get rejected',
      items: [
        'Signature is too small inside the image ("miniature") — crop closer.',
        'File is under the minimum KB — use this tool instead of a max-only compressor.',
        'Written in capital letters when the form asks for a running signature.',
        'Blurry or shadowed photo — sign with a darker pen and shoot in daylight.',
        'Wrong pixel dimensions even though the KB size is correct.',
      ],
    },
    faq: [
      { q: 'How do I resize my signature between 10KB and 20KB?', a: 'Upload the signature, choose a preset or pixel size, crop tightly, and process. KbSnap compresses into the 10–20KB range and shows a pass or fail check.' },
      { q: 'My signature file is only 5KB. How do I increase it to 10KB?', a: 'This tool enforces the 10KB minimum by using higher JPEG quality. If it is still too small, increase the pixel dimensions slightly.' },
      { q: 'Which pixel size should I use?', a: 'Use the exact size in your notification. Common exam sizes are around 140×60 px, but they vary, so check the exam pages on KbSnap or the official notice.' },
      { q: 'Black or blue ink?', a: 'Most forms accept black or dark blue ink on white paper. Some specify one colour — follow your notification.' },
      { q: 'Can I use a signature drawn on a phone screen?', a: 'Only if the form allows it. Most exam portals expect a signature on paper that is scanned or photographed.' },
      { q: 'Is my signature uploaded?', a: 'No. It is processed on your device and never sent to KbSnap.' },
    ],
    related: [
      { href: '/tools/signature-resize', label: 'Signature resizer (custom)', description: 'Any size and KB target.' },
      { href: '/guides/how-to-scan-signature', label: 'How to scan a signature', description: 'Get a clean image first.' },
      { href: '/tools/ssc-photo-resizer', label: 'SSC photo & signature resizer', description: 'Presets for CGL, CHSL, GD, MTS.' },
      { href: '/tools/resize-image-to-kb', label: 'Resize image in KB', description: 'Set the exact pixel size and KB limit.' },
    ],
  },
  {
    slug: 'compress-pdf-to-100kb',
    breadcrumb: 'Compress PDF to 100KB',
    title: 'Compress PDF to 100KB — Certificates & Marksheets | KbSnap',
    description:
      'Get a one- or two-page certificate or marksheet PDF under 100KB in your browser. See what fits at 100KB and what to do if it won’t go lower. Free, no upload.',
    keywords: ['compress pdf to 100kb', 'reduce pdf size to 100kb', 'pdf to 100kb', 'pdf compressor 100kb', 'compress certificate pdf'],
    h1: 'Compress PDF to 100KB Online',
    intro:
      'A 100KB limit is tight: it suits one or two scanned pages, not a whole file. The tool below is already set to 100KB. Further down you can see what fits at this size and what to do if your PDF still comes out too big.',
    updated: '2026-10-09',
    tool: { kind: 'pdf', initialTargetKB: 100 },
    toolNote: '100KB is a best-effort target. The size is checked and shown before you download.',
    why: {
      heading: 'What fits in 100KB',
      paragraphs: [
        'Think of the limit as a budget per page. One scanned page gets the full 100KB, two pages get about 50KB each, and four pages only 25KB each. At 50KB or more a normal A4 certificate stays clearly readable; around 25KB small print such as marks tables, seals and roll numbers starts to blur.',
        'How the page was scanned matters as much as how many pages there are. A colour photo of a certificate taken on a phone is mostly background texture and shadow, and that costs bytes. The same page scanned in greyscale, cropped to the paper edge, at around 150–200 DPI, often starts below 300KB, and that compresses to 100KB with little visible loss.',
      ],
    },
    guide: [
      {
        heading: 'Documents that usually fit a 100KB limit',
        paragraphs: [
          'Single-page documents are the natural fit: a caste or category certificate, an income or domicile certificate, a Class 10 or 12 marksheet, a one-page experience letter, or an ID card scanned front and back on one page. Your form decides the actual limit and the pages it wants, so use the number printed in the instructions, not this list.',
          'If the form asks for several documents in one 100KB file, it is usually expecting only the key page of each. Upload exactly the pages it asks for. Every extra page cuts the budget for the ones that matter.',
        ],
      },
      {
        heading: 'Colour or greyscale for a 100KB file?',
        paragraphs: [
          'Use greyscale unless the form says the document must be in colour. A colour scan stores three channels of detail, including paper tint, shadows and the colours of the background pattern, and none of it helps anyone read the text. Greyscale keeps stamps, signatures and printed marks clear, so the same 100KB goes further.',
          'If colour is required, for example for a photo ID or a certificate with a coloured seal, crop tightly and upload just that one page. A single colour page at 100KB is usually fine; three colour pages at 100KB usually are not.',
        ],
      },
      {
        heading: 'Check the result before you upload it',
        paragraphs: [
          'A file under 100KB is only useful if the person verifying it can read it. Open the compressed PDF and zoom in on the smallest details: your name, roll or registration number, the issue date, the seal and the signature of the issuing officer. If any of those are blurred, the file can be rejected even though it met the size limit.',
          'Also check the order and orientation of the pages and that no page is missing. KbSnap compresses the file on your device and never uploads it, so you can try again with fewer pages or a cleaner scan as many times as you need.',
        ],
      },
    ],
    table: {
      heading: 'What to expect at 100KB',
      headers: ['What you upload', 'Budget per page', 'Likely result'],
      rows: [
        ['1 scanned page (greyscale, cropped)', '~100KB', 'Sharp, text easy to read'],
        ['2 pages (front and back of a marksheet or ID)', '~50KB', 'Readable; check small print'],
        ['4 pages', '~25KB', 'Small text may blur; a 200KB limit fits better'],
        ['Phone photo in colour, uncropped', 'Varies', 'Crop and rescan first, then compress'],
      ],
    },
    fixes: {
      heading: 'Still over 100KB? Try these in order',
      items: [
        { href: '/tools/split-pdf', label: 'Keep only the pages the form needs', description: 'Split the PDF and upload just the required page or pages. Fewer pages leave more KB for each.' },
        { href: '/guides/scan-documents-with-phone', label: 'Rescan in greyscale at a lower resolution', description: 'Use your scanner app’s greyscale or B&W filter and crop to the paper edge. This usually saves more than any compression setting.' },
        { href: '/tools/jpg-to-pdf', label: 'Rebuild the PDF from page photos', description: 'If the original PDF is a mix of large images, photograph each page and build a new PDF with the 100KB limit selected.' },
        { href: '/tools/compress-pdf-to-200kb', label: 'Check whether the form allows 200KB', description: 'Some forms allow a larger limit for multi-page documents. Use it rather than squeezing four pages into 100KB.' },
      ],
    },
    steps: [
      'Tap to choose your PDF (up to 50MB).',
      'Leave the 100KB target selected.',
      'Press Compress and wait for each page to be processed.',
      'Open the result, zoom in on the smallest text, and download only if it is readable.',
    ],
    tips: {
      heading: 'Before you compress to 100KB',
      items: [
        'Delete blank back sides and cover pages first.',
        'Rotate pages upright: a sideways page still uses the same bytes.',
        'Unlock password-protected PDFs in your PDF viewer before uploading here.',
        'Name the file the way the form asks, for example caste_certificate.pdf.',
      ],
    },
    faq: [
      { q: 'How many pages can I fit in a 100KB PDF?', a: 'One or two scanned pages stay comfortably readable. Three or four pages can fit, but each gets about 25–33KB, so small print may blur. Check the result before you upload it.' },
      { q: 'My PDF is 2MB. Can it really go down to 100KB?', a: 'Usually yes, if it is one or two pages. Most of that 2MB is image data from the scan or phone camera, and that is what the tool shrinks. Long documents may not reach 100KB and still stay readable.' },
      { q: 'The result is 100KB but blurry. What should I do?', a: 'Upload fewer pages, or rescan the page in greyscale and cropped to the paper edge, then compress again. A cleaner scan stays sharper at the same size.' },
      { q: 'Will the text in my PDF still be selectable at 100KB?', a: 'In a scanned PDF there is no text to select anyway: every page is already a picture. In a typed PDF, KbSnap keeps the text selectable if shrinking the images alone reaches 100KB. Otherwise it turns the pages into images, and the result tells you which happened.' },
      { q: 'Can I compress a password-protected PDF to 100KB?', a: 'Not directly. Open it in your PDF viewer, enter the password, and save or print an unlocked copy. Then compress that copy here.' },
      { q: 'Is 100KB the same as 0.1MB?', a: 'Close enough for upload forms. Strictly, 100KB is 102,400 bytes and 0.1MB is about 104,858 bytes. Aim to finish a few KB under the stated limit and either reading is satisfied.' },
    ],
    related: without(PDF_RELATED, 'compress-pdf-to-100kb'),
  },
  {
    slug: 'compress-pdf-to-200kb',
    breadcrumb: 'Compress PDF to 200KB',
    title: 'Compress PDF to 200KB Online — Multi-Page Scans | KbSnap',
    description:
      'Bring a 3–6 page scanned PDF under 200KB with text still readable. Plan the KB per page, compress in your browser, check the size, then download. Free.',
    keywords: ['compress pdf to 200kb', 'reduce pdf size to 200kb', 'pdf to 200kb', 'pdf under 200kb', 'compress pdf for online application'],
    h1: 'Compress PDF to 200KB Online',
    intro:
      'A 200KB limit is usually meant for documents of several pages: degree certificates, combined marksheets, experience letters or an ID proof with an address page. The tool is already set to 200KB. Below is how to plan the pages so every one stays readable.',
    updated: '2026-10-09',
    tool: { kind: 'pdf', initialTargetKB: 200 },
    toolNote: '200KB is a best-effort target. The size is checked and shown before you download.',
    why: {
      heading: 'Plan the pages before you compress',
      paragraphs: [
        'Divide 200 by the number of pages to see each page’s budget. Up to about five pages, each page keeps 40KB or more, which is enough for typed text and printed marks tables. At eight to ten pages the budget drops to 20–25KB, and handwriting, faint stamps and photo IDs are the first to suffer.',
        'Pages are not equal. A typed letter with a white background costs very little, while a colour scan of a certificate with a border and a hologram costs a lot. When KbSnap has to convert pages to images to reach the target, every page is treated the same, so one heavy page can pull the quality of all the others down. Rescan that page in greyscale first and the rest stay sharper.',
      ],
    },
    guide: [
      {
        heading: 'Documents that usually fit a 200KB limit',
        paragraphs: [
          'Typical cases are a graduation degree with consolidated marksheets, several semester marksheets combined into one file, an experience or relieving letter of two or three pages, and an ID proof that includes an address page. These are examples only: your form decides the limit and which pages to include.',
          'When a form asks for one combined PDF, put the pages in the order it lists and leave out anything it doesn’t ask for. If it allows separate uploads, a separate file for each document gives every one the full 200KB.',
        ],
      },
      {
        heading: 'One combined PDF or separate files?',
        paragraphs: [
          'The answer changes how much room each page gets. Five documents of one page each, uploaded separately, can each use the full 200KB and stay very sharp. The same five pages merged into one file share 200KB, about 40KB each. That is still readable, but there is far less margin for faint stamps or handwriting.',
          'So read the upload section of the form carefully. If it shows a separate upload slot for each document, compress each file on its own. If it shows a single slot labelled with several documents, merge them first in the listed order and then compress the combined file once, rather than compressing each page and merging afterwards.',
        ],
      },
      {
        heading: 'Scanning a set of pages so they compress evenly',
        paragraphs: [
          'Scan every page the same way: the same app, the same greyscale or colour setting, and cropped to the paper edge. Pages that match compress evenly, so none of them ends up much blurrier than the rest. Mixing a flatbed scan with a few phone photos taken at an angle is the most common reason one page comes out poor.',
          'Before compressing, flip through the PDF and remove blank backs, instruction sheets and second copies. Then compress, open the result, and zoom in on the last page as well as the first. Problems tend to show up on the heaviest page, not the first one.',
        ],
      },
    ],
    table: {
      heading: 'Approximate budget per page at 200KB',
      headers: ['Pages', 'Approx. KB per page', 'Readability'],
      rows: [
        ['1–2', '100–200KB', 'Excellent'],
        ['3–5', '40–65KB', 'Good for typed and printed text'],
        ['6–10', '20–33KB', 'Fair; check stamps, handwriting and small print'],
        ['10+', 'Under 20KB', 'Split the file, or ask whether separate uploads are allowed'],
      ],
    },
    fixes: {
      heading: 'Still over 200KB? Try these in order',
      items: [
        { href: '/tools/split-pdf', label: 'Drop pages the form does not ask for', description: 'Split out instructions pages, blank backs and duplicate copies, then compress what is left.' },
        { href: '/guides/scan-documents-with-phone', label: 'Rescan the heaviest page in greyscale', description: 'One colour photo-scan can use more than the rest of the file together. Rescan it cropped and in greyscale.' },
        { href: '/tools/merge-pdf', label: 'Re-merge separate scans under 200KB', description: 'If the pages came from different PDFs, merge them again with a 200KB size limit set.' },
        { href: '/tools/compress-pdf-to-100kb', label: 'Need it even smaller?', description: 'For a single page that must be under 100KB, use the 100KB page and its page-budget table.' },
      ],
    },
    steps: [
      'Put the pages in the order the form lists them, and remove extras.',
      'Choose the PDF here; 200KB is already selected.',
      'Press Compress and follow the page-by-page progress.',
      'Scroll through every page of the result before you download and upload it.',
    ],
    tips: {
      heading: 'Tips for multi-page PDFs',
      items: [
        'Check whether the form wants one combined PDF or one file per document.',
        'On low-memory phones, close other apps before compressing a long PDF.',
        'Very high-resolution scans take longer to process; 150–200 DPI is plenty for forms.',
        'Keep the original file. Compress a fresh copy if you need to try another size.',
      ],
    },
    faq: [
      { q: 'How do I fit 5 certificates into one 200KB PDF?', a: 'Merge them in the order the form lists, remove pages it does not need, then compress to 200KB. Each of five pages gets about 40KB, which keeps printed text readable.' },
      { q: 'Why is one page blurry while the others look fine?', a: 'That page usually started as a colour or very high-resolution scan. Rescan just that page in greyscale, cropped to the paper edge, and replace it before compressing again.' },
      { q: 'Should I compress each document separately or as one file?', a: 'Follow the form. If it allows separate uploads, compress each document on its own so each one gets the full 200KB. If it wants one file, merge first and compress the combined PDF.' },
      { q: 'Will stamps and signatures stay visible at 200KB?', a: 'Usually, for up to about five pages. Faint blue or violet stamps fade first, so zoom in on them in the result. A greyscale rescan with slightly higher contrast keeps them darker.' },
      { q: 'My certificate was downloaded, not scanned. Does that change anything?', a: 'Yes. A PDF issued digitally is mostly text and small graphics, so it is often already under 200KB, or gets there with the text still selectable. Scanned PDFs are pages of images, and those are what this target is mainly for.' },
      { q: 'What if a 10-page PDF won’t go below 200KB?', a: 'That leaves under 20KB a page, which is very little for scanned pages. Remove pages the form does not ask for, or rescan in greyscale. Some forms set a larger limit for long documents, so check the instructions.' },
    ],
    related: without(PDF_RELATED, 'compress-pdf-to-200kb'),
  },
  {
    slug: 'ssc-photo-resizer',
    breadcrumb: 'SSC Photo & Signature Resizer',
    title: 'SSC Signature Resizer 2026 — 10–20KB, 6×2 cm (CGL, CHSL, GD)',
    updated: '2026-10-09',
    description:
      'SSC CGL, CHSL, GD and MTS: the photo is captured live; the signature is a 10–20KB JPEG, about 6 × 2 cm. Resize it to the exact range, free, in your browser.',
    keywords: ['ssc photo resize', 'ssc photo resizer', 'ssc signature resize', 'ssc cgl photo resize', 'ssc chsl photo size', 'ssc gd photo resize'],
    h1: 'SSC Photo & Signature Resizer',
    intro:
      'Pick your SSC exam to get the exact photo and signature sizes, or use the signature presets below. Processing is done in your browser.',
    tool: {
      kind: 'image',
      initialTarget: { width: 708, height: 236, targetKB: 20 },
      quickTargets: [20, 50],
      presetsFromExams: 'signature',
      enableSignatureCleanup: true,
      minTargetKB: 10,
      downloadName: 'kbsnap-ssc',
    },
    toolNote: 'Choose your SSC exam\'s signature preset. For photo steps, open the exam page from the table below.',
    why: {
      heading: 'SSC now captures your photo live',
      paragraphs: [
        'According to SSC\'s recent notices, the photograph is captured live through the online application module or the mySSC app — you stand or sit in front of the camera when prompted. In that case you do not upload a photo file at all.',
        'Your signature is still uploaded as an image: JPEG, 10–20KB, about 6.0 cm wide × 2.0 cm high. SSC\'s notices say blurred or "miniature" signatures are rejected. The presets here are 708×236 pixels (6 × 2 cm at 300 DPI); crop tightly so the signature fills the box.',
      ],
    },
    table: {
      heading: 'SSC photo and signature sizes on KbSnap',
      headers: ['Exam', 'Photo (if uploaded)', 'Signature'],
      rows: [],
      examColumns: ['photo', 'signature'],
      caption: 'Specs change between notifications. Confirm on ssc.gov.in before you apply.',
    },
    examIds: ['ssc-cgl', 'ssc-chsl', 'ssc-gd', 'ssc-mts', 'ssc-steno', 'ssc-selection-post'],
    steps: [
      'Find your exam in the table and open its page, or choose a preset above.',
      'Upload your signature (and photo if your form asks for one).',
      'Crop so the signature fills most of the box, then process.',
      'Confirm the pass/fail check and download the JPG for your SSC application.',
    ],
    tips: {
      heading: 'Before you apply on ssc.gov.in',
      items: [
        'For live capture, sit in good light facing the camera with a plain background behind you.',
        'Remove caps, masks and spectacles before the live photo is captured.',
        'Sign on plain white paper and keep the signature horizontal.',
        'Keep the same signature style you will use in the exam hall.',
      ],
    },
    faq: [
      { q: 'Do I need to upload a photo for SSC exams?', a: 'SSC\'s recent notices say the photo is captured live during the application. If your form still shows a photo upload field, use the photo size listed for your exam.' },
      { q: 'What is the SSC signature size in KB?', a: 'SSC\'s 2025–2026 notices for CGL, CHSL, MTS, GD, Stenographer and Selection Posts all ask for a JPEG signature of 10–20KB, about 6.0 cm wide × 2.0 cm high.' },
      { q: 'Why was my SSC signature rejected?', a: 'SSC\'s notices name blurred and "miniature" signatures as the main reasons. Crop so the signature fills the box, and keep the file inside 10–20KB.' },
      { q: 'Can I resize my SSC signature on my phone?', a: 'Yes. Take a clear photo of your signature and upload it here in your mobile browser.' },
      { q: 'Is my signature uploaded to KbSnap?', a: 'No. It is processed on your device.' },
      { q: 'Which SSC exams are covered?', a: 'CGL, CHSL, GD, MTS, Stenographer, and Selection Post — open each exam page for its specific sizes.' },
    ],
    related: [
      { href: '/tools/signature-resize-10kb-to-20kb', label: 'Signature resize 10KB–20KB', description: 'Enforces the SSC-style minimum and maximum.' },
      { href: '/guides/how-to-scan-signature', label: 'How to scan a signature', description: 'Get a clean signature image first.' },
      { href: '/guides/photo-rejection-reasons', label: 'Why exam photos get rejected', description: '10 common reasons.' },
      { href: '/exams/central', label: 'All central government exams', description: 'UPSC, RRB, and more.' },
    ],
  },
  {
    slug: 'jpg-to-pdf-under-50kb',
    breadcrumb: 'JPG to PDF Under 50KB',
    title: 'JPG to PDF Under 50KB — One-Page Certificates | KbSnap',
    description:
      'Convert a JPG, PNG, or HEIC scan into a PDF under 50KB for strict upload limits. Lowers quality and resolution automatically. Free, runs in your browser.',
    keywords: ['jpg to pdf under 50kb', 'jpg to pdf 50kb', 'image to pdf under 50kb', 'photo to pdf 50kb', 'convert jpg to pdf below 50kb'],
    h1: 'JPG to PDF Under 50KB',
    intro:
      'Add your image, keep 50KB selected, and create the PDF. If lower JPEG quality alone cannot reach 50KB, KbSnap also lowers the image resolution step by step until it fits.',
    updated: '2026-10-09',
    tool: { kind: 'images-to-pdf', initialMaxKB: 50 },
    toolNote: '50KB is very small. One cleanly cropped page works best — check the size shown before downloading.',
    why: {
      heading: 'Where a 50KB PDF limit shows up',
      paragraphs: [
        'Some scholarship, university, and state recruitment portals cap each scanned certificate, caste certificate, or ID proof at 50KB. That limit is meant for a single page, not a bundle of documents.',
        'A phone photo of a document is usually 2–5MB, so it has to shrink about 50–100 times. KbSnap first searches for the highest JPEG quality that fits. If that is not enough, it lowers the resolution to 1400px, 1000px, and then 700px on the longest side, so text stays readable instead of turning into blocky artefacts.',
      ],
    },
    guide: [
      {
        heading: 'Take the photo with 50KB in mind',
        paragraphs: [
          'Most of the work happens before you open this page. Lay the document flat on a dark table, stand directly above it in daylight, and fill the frame with the paper. A tilted photo with the floor and your shadow in it wastes most of the 50KB on things nobody needs to read.',
          'If your phone has a document scanner (Notes on iPhone, Google Drive or the camera’s document mode on Android), use it. It straightens the page, crops to the edges and evens out the light, and its black-and-white filter makes printed text compress far better than a colour photo. Save the result as an image and add it here.',
        ],
      },
      {
        heading: 'Why one page at a time',
        paragraphs: [
          'A PDF under 50KB has room for roughly one readable page. Two pages share the budget at about 25KB each, which is only enough for large, high-contrast print. If a form asks for a certificate that has a front and a back, check whether it wants both sides; often only the front carries the details the verifier needs.',
          'When the form gives a separate upload slot for each document, make a separate 50KB PDF for each one rather than merging them. Each file then gets the whole budget. Only combine pages when the form clearly asks for a single file.',
        ],
      },
      {
        heading: 'Read it before you upload it',
        paragraphs: [
          'Open the PDF you downloaded and zoom in on the smallest details: your name, the certificate or roll number, dates and the issuing officer’s seal. If you can read them comfortably on your phone, the verifier can too. If not, crop tighter or rescan rather than uploading a file that only meets the size limit.',
          'Everything runs in your browser and nothing is uploaded to KbSnap, so you can try a different crop or page size as many times as you need. Keep the original photo; it is your starting point if the portal asks you to upload again.',
        ],
      },
    ],
    table: {
      heading: 'How many pages fit in a 50KB PDF?',
      headers: ['Pages', 'Budget per page', 'What to expect'],
      rows: [
        ['1 page', 'about 50KB', 'Readable text on a cleanly cropped scan'],
        ['2 pages', 'about 25KB', 'Readable only for simple, high-contrast documents'],
        ['3+ pages', 'under 17KB', 'Small text blurs — use the 100KB or 200KB page'],
      ],
      caption: 'Estimates for typical phone photos of documents. Clean, bright scans fit more.',
    },
    fixes: {
      heading: 'Still over 50KB, or hard to read? Try these',
      items: [
        { href: '/guides/scan-documents-with-phone', label: 'Rescan with your phone’s document mode', description: 'A straightened, cropped black-and-white scan needs a fraction of the bytes of a colour photo.' },
        { href: '/tools/split-pdf', label: 'Already have a multi-page PDF?', description: 'Split out just the page the form asks for, then convert or compress that page alone.' },
        { href: '/tools/compress-pdf-to-100kb', label: 'Check whether the form allows 100KB', description: 'If it does, the extra room keeps small print and seals far clearer.' },
        { href: '/tools/heic-to-jpg', label: 'iPhone photo in HEIC format?', description: 'HEIC is converted automatically here, but you can also convert it to JPG first.' },
      ],
    },
    steps: [
      'Photograph or scan the document flat, in bright light, and crop to the paper edges.',
      'Add the JPG, PNG, WebP, or HEIC image — 50KB is already selected.',
      'Choose A4 if the portal expects a standard page, or "Same as image" for a tighter page.',
      'Press Create PDF, confirm the size is under 50KB, and download.',
    ],
    tips: {
      heading: 'Getting a readable PDF under 50KB',
      items: [
        'Crop away the desk and shadows — every background pixel costs bytes.',
        'Shoot in daylight; grainy low-light photos compress badly.',
        'Use one page per PDF unless the form explicitly wants them combined.',
        'Black text on white paper compresses far better than coloured or stamped documents.',
        'If the result is still too large, remove a page or check whether the form allows 100KB.',
      ],
    },
    faq: [
      { q: 'How do I convert a JPG to a PDF under 50KB?', a: 'Add the image, keep the 50KB limit selected, and press Create PDF. KbSnap lowers JPEG quality and, if needed, resolution until the PDF fits, then shows the final size.' },
      { q: 'Why is my PDF still over 50KB?', a: 'Very detailed photos or several pages may not fit even at the lowest resolution step. Crop tighter, remove pages, or use a 100KB limit if the portal allows it.' },
      { q: 'Will the text still be readable at 50KB?', a: 'For a single, well-lit, cropped page, usually yes. Tiny print and photos of colourful documents lose detail first — zoom into the preview before uploading.' },
      { q: 'Can I convert a PNG or iPhone HEIC photo?', a: 'Yes. PNG, WebP, and HEIC images are converted automatically; transparent areas become white.' },
      { q: 'Does page size change the file size?', a: 'Hardly. The size mostly depends on the image content and resolution. A4 adds white margins around the image, which cost almost nothing.' },
      { q: 'Is my document uploaded anywhere?', a: 'No. The PDF is created in your browser and your files never leave your device.' },
    ],
    related: without(JPG_PDF_RELATED, 'jpg-to-pdf-under-50kb'),
  },
  {
    slug: 'jpg-to-pdf-under-100kb',
    breadcrumb: 'JPG to PDF Under 100KB',
    title: 'JPG to PDF Under 100KB — Multiple Images, Free | KbSnap',
    description:
      'Combine one to three JPG, PNG, or HEIC scans into a single PDF under 100KB for certificates and ID proofs. Reorder pages, pick A4. Free, nothing uploaded.',
    keywords: ['jpg to pdf under 100kb', 'jpg to pdf 100kb', 'image to pdf under 100kb', 'photo to pdf below 100kb', 'certificate jpg to pdf 100kb'],
    h1: 'JPG to PDF Under 100KB',
    intro:
      'Turn a certificate, ID card, or marksheet photo into a PDF under 100KB. Add front and back as separate pages, set the order, and download — all in your browser.',
    tool: { kind: 'images-to-pdf', initialMaxKB: 100 },
    toolNote: 'The final size is always shown before download. The 100KB limit is best effort for very large sets of images.',
    why: {
      heading: 'Why 100KB is the most common document limit',
      paragraphs: [
        'Government and exam portals often allow 100KB for supporting documents such as caste or category certificates, domicile certificates, ID proofs, and single-page marksheets. It is enough for clear text on one to three pages.',
        'Front-and-back documents like an Aadhaar or PAN card are a common case: add both sides, keep them in order, and KbSnap puts each on its own page inside one PDF under 100KB.',
      ],
    },
    table: {
      heading: 'How many pages fit in a 100KB PDF?',
      headers: ['Pages', 'Budget per page', 'What to expect'],
      rows: [
        ['1 page', 'about 100KB', 'Sharp, close to the original scan'],
        ['2 pages (front and back)', 'about 50KB', 'Clear text and photo'],
        ['3 pages', 'about 33KB', 'Readable documents'],
        ['4+ pages', 'under 25KB', 'Use the 200KB page for better quality'],
      ],
      caption: 'Estimates for typical phone photos of documents.',
    },
    steps: [
      'Add one or more JPG, PNG, WebP, or HEIC images — 100KB is preselected.',
      'Use the up and down buttons to put pages in the order the form expects.',
      'Choose A4 portrait for standard documents, or landscape for ID cards and receipts.',
      'Create the PDF, check it is under 100KB, and download.',
    ],
    tips: {
      heading: 'Tips for certificates and ID proofs',
      items: [
        'Place the document on a dark surface so the edges are easy to crop.',
        'Keep all four corners of ID cards visible — portals may reject cut-off cards.',
        'Scan front and back in the same lighting so both pages look consistent.',
        'Check whether the form wants one combined PDF or a separate file per document.',
      ],
    },
    faq: [
      { q: 'How do I make a PDF under 100KB from photos?', a: 'Add the photos, keep the 100KB limit, set the page order, and press Create PDF. KbSnap compresses all pages together to fit the limit.' },
      { q: 'Can I put the front and back of my ID card in one PDF?', a: 'Yes. Add both images; each becomes one page. Move them up or down to put the front first.' },
      { q: 'Should I choose A4 or "Same as image"?', a: 'A4 is safest for official uploads because every page has a standard size. "Same as image" makes each page match its photo, with no margins.' },
      { q: 'What if my PDF is over 100KB?', a: 'KbSnap lowers quality and then resolution automatically. If it still does not fit, remove pages or crop the images tighter.' },
      { q: 'Is there a watermark?', a: 'No. KbSnap adds no watermark and needs no signup.' },
      { q: 'Are my images uploaded?', a: 'No. Conversion runs entirely in your browser.' },
    ],
    related: without(JPG_PDF_RELATED, 'jpg-to-pdf-under-100kb'),
  },
  {
    slug: 'jpg-to-pdf-under-200kb',
    breadcrumb: 'JPG to PDF Under 200KB',
    title: 'JPG to PDF Under 200KB — Combine Photos, Free | KbSnap',
    description:
      'Combine multiple JPG, PNG, or HEIC images into one PDF under 200KB for exam and job application forms. Reorder pages, A4 or Letter. Free, private, no upload.',
    keywords: ['jpg to pdf under 200kb', 'jpg to pdf 200kb', 'image to pdf under 200kb', 'multiple jpg to pdf 200kb', 'photo to pdf 200kb'],
    h1: 'JPG to PDF Under 200KB',
    intro:
      'Add your scans, arrange them in order, and get one PDF under 200KB. Ideal for marksheets, experience letters, and multi-page certificates on application portals.',
    tool: { kind: 'images-to-pdf', initialMaxKB: 200 },
    toolNote: 'The size budget is shared across all pages — fewer pages means sharper pages.',
    why: {
      heading: 'What fits in 200KB',
      paragraphs: [
        '200KB is a common limit for documents that run to several pages, such as semester marksheets, degree certificates with a back side, or experience letters. It leaves roughly 40KB per page for a five-page scan, which keeps normal print readable.',
        'KbSnap compresses every page with the same quality setting, so no single page ends up much blurrier than the rest. If the images are very detailed, it also reduces their resolution to stay under 200KB.',
      ],
    },
    table: {
      heading: 'How many pages fit in a 200KB PDF?',
      headers: ['Pages', 'Budget per page', 'What to expect'],
      rows: [
        ['1 page', 'about 200KB', 'Close to the original photo'],
        ['2–3 pages', '65–100KB', 'Clear text and details'],
        ['4–6 pages', '33–50KB', 'Readable documents, softer photos'],
        ['7+ pages', 'under 30KB', 'Small text may blur — try 300KB'],
      ],
      caption: 'Estimates for typical phone photos of documents. Clean, bright scans fit more pages.',
    },
    steps: [
      'Add up to 30 images at once — 200KB is already selected.',
      'Drag pages (or use the arrows) into the order the form expects.',
      'Pick A4 or Letter, orientation, and margin.',
      'Create the PDF, check the page count and size, and download.',
    ],
    tips: {
      heading: 'Common mistakes with 200KB PDFs',
      items: [
        'Adding 10+ phone photos — each page then gets under 20KB. Split into separate PDFs if allowed.',
        'Screenshots with small text compress worse than photos; crop them to the useful area.',
        'Leaving blank or duplicate pages in the set.',
        'Uploading pages in the wrong order — check the order in the list before creating the PDF.',
      ],
    },
    faq: [
      { q: 'How do I convert multiple JPGs into one PDF under 200KB?', a: 'Add all the images, arrange them, keep the 200KB limit, and press Create PDF. You get a single PDF with one page per image.' },
      { q: 'How many pages can I fit in 200KB?', a: 'Up to about five or six document pages stay readable. More pages are possible, but each gets less detail.' },
      { q: 'Will every page have the same quality?', a: 'Yes. One quality setting is applied to all pages, so the whole document looks consistent.' },
      { q: 'Can I mix portrait and landscape images?', a: 'Yes. With orientation set to Auto, each A4 page turns to match its image.' },
      { q: 'I already have a PDF. Can I shrink it to 200KB?', a: 'Yes — use Compress PDF to 200KB instead, which reduces an existing PDF.' },
      { q: 'Is it safe for ID documents?', a: 'Yes. Files are processed on your device and are never uploaded to KbSnap.' },
    ],
    related: without(JPG_PDF_RELATED, 'jpg-to-pdf-under-200kb'),
  },
  {
    slug: 'jpg-to-pdf-under-300kb',
    breadcrumb: 'JPG to PDF Under 300KB',
    title: 'JPG to PDF Under 300KB Online — Free, No Upload | KbSnap',
    description:
      'Merge several JPG, PNG, or HEIC scans into one PDF under 300KB for longer document sets. Reorder pages and choose A4 or Letter. Free and private.',
    keywords: ['jpg to pdf under 300kb', 'jpg to pdf 300kb', 'image to pdf under 300kb', 'multiple images to pdf 300kb', 'photo to pdf 300kb'],
    h1: 'JPG to PDF Under 300KB',
    intro:
      'Need more room than 200KB? Combine a longer set of scans — all semester marksheets, or several proofs — into one PDF under 300KB.',
    tool: { kind: 'images-to-pdf', initialMaxKB: 300 },
    toolNote: 'The final size is shown before download.',
    why: {
      heading: 'When to use a 300KB limit',
      paragraphs: [
        'Some portals allow 300KB for combined documents, such as all semester marksheets in one file, or an address proof and ID proof together. The extra room keeps small print readable on six to eight pages.',
        'If the form only allows 200KB, use the 200KB page instead — a PDF that is 1KB over the limit is still rejected.',
      ],
    },
    table: {
      heading: 'How many pages fit in a 300KB PDF?',
      headers: ['Pages', 'Budget per page', 'What to expect'],
      rows: [
        ['1–3 pages', '100–300KB', 'Excellent'],
        ['4–8 pages', '38–75KB', 'Clear text'],
        ['9–15 pages', '20–33KB', 'Readable — check small print'],
      ],
      caption: 'Estimates for typical phone photos of documents.',
    },
    steps: [
      'Add all the images for the document set — 300KB is preselected.',
      'Put the pages in order with the arrows or by dragging.',
      'Choose page size, orientation, and margin.',
      'Create the PDF and confirm it is under 300KB before downloading.',
    ],
    tips: {
      heading: 'Organising a longer PDF',
      items: [
        'Rename your photos (for example 01, 02, 03) before adding them, so they load in order.',
        'Keep all pages the same orientation where possible for easier reading.',
        'Remove blank backs of single-sided documents.',
        'Close other apps on low-memory phones when converting many large photos.',
      ],
    },
    faq: [
      { q: 'How do I make a PDF under 300KB from several photos?', a: 'Add the photos, arrange them, keep 300KB selected, and press Create PDF.' },
      { q: 'How many images can I add?', a: 'Up to 30 images, each up to 20MB.' },
      { q: 'Why are my pages in the wrong order?', a: 'Images are added in the order your device provides them. Use the up and down buttons to rearrange before creating the PDF.' },
      { q: 'Can I choose a different limit?', a: 'Yes. Pick 50KB, 100KB, 200KB, 500KB, or No limit in the tool at any time.' },
      { q: 'Does it work on mobile?', a: 'Yes, on Android and iPhone browsers. Very long sets of large photos may be slower on older phones.' },
      { q: 'Are my files uploaded?', a: 'No. The PDF is built on your device.' },
    ],
    related: without(JPG_PDF_RELATED, 'jpg-to-pdf-under-300kb'),
  },
  {
    slug: 'resize-image-to-10kb',
    breadcrumb: 'Resize Image to 10KB',
    title: 'Resize Image to 10KB Online Free — Signatures & Thumbs',
    description:
      'Compress a signature, thumb impression, or small photo to under 10KB in your browser. Set exact pixels, crop, and download a JPG. Free, private, no signup.',
    keywords: ['resize image to 10kb', 'compress image to 10kb', 'photo to 10kb', 'jpg to 10kb', 'signature 10kb'],
    h1: 'Resize Image to 10KB Online',
    intro:
      'Choose an image, keep 10KB selected, set the pixel size your form needs, and download a JPG under 10KB. The image is processed on your device. Below: what fits in 10KB, and why "10KB" on a form is sometimes a minimum, not a maximum.',
    updated: '2026-10-09',
    tool: {
      kind: 'image',
      initialTarget: { width: 300, height: 120, targetKB: 10 },
      quickTargets: [10, 20, 30],
      preserveOriginalDimensions: true,
      enableSignatureCleanup: true,
      downloadName: 'kbsnap-10kb',
    },
    toolNote: 'Paper cleanup is available for signatures. Turn it off for photos.',
    why: {
      heading: 'What fits in 10KB?',
      paragraphs: [
        '10KB is the smallest limit you will usually see on Indian application forms. It is mostly used for signatures, left-thumb impressions, and very small photo boxes on older portals and scholarship forms.',
        'A 10KB JPEG can only hold a small image. A signature on white paper fits easily because most of it is plain background, but a photo needs to be small in pixels — around 150–250px wide — to look clear at 10KB.',
      ],
    },
    guide: [
      {
        heading: 'Is 10KB your maximum or your minimum?',
        paragraphs: [
          'Read the line on the form again before you resize. "Signature: 10KB to 20KB" means the file must be at least 10KB, and a 9KB file is rejected just like a 25KB one. The SSC notices KbSnap has checked, for example, ask for a signature between 10KB and 20KB. If that is your case, use the 10KB–20KB signature page instead, which enforces the minimum as well as the maximum.',
          'If the form says "maximum 10KB" or "up to 10KB", this page is the right one. Aim a little under the limit, around 9KB, so the file still passes if the portal counts a kilobyte as 1,000 bytes rather than 1,024.',
        ],
      },
      {
        heading: 'Fewer pixels beat lower quality',
        paragraphs: [
          'There are two ways to make a JPEG smaller: lower its quality or lower its pixel size. At 10KB the order matters. A 600×250 signature squeezed into 10KB turns blocky around every stroke, while the same signature at 300×120 fits comfortably at high quality and looks crisp on the portal, which shows it small anyway.',
          'So set the pixel size first. If your form lists one, type it in exactly. If it does not, start with the suggested sizes in the table on this page, process, and look at the result. Only if it still does not fit should you let the quality drop further.',
        ],
      },
      {
        heading: 'Getting a signature or thumb impression ready for 10KB',
        paragraphs: [
          'Sign with a black pen on plain white paper and photograph it in daylight, holding the phone straight above the page. Shadows and grey paper turn into noise, and noise is expensive in a small JPEG. Paper cleanup in the tool turns the background pure white, which is often what makes the difference between 14KB and 8KB.',
          'For a thumb impression, use enough ink for the ridges to show but not so much that they merge into a blot. Crop to the print with a small margin. Then open the downloaded file at full size and check that the signature or ridges are still clearly readable before you upload it.',
        ],
      },
    ],
    table: {
      heading: 'Suggested pixel sizes for a clear 10KB JPG',
      headers: ['Image type', 'Suggested size', 'Why'],
      rows: [
        ['Signature', '140×60 to 300×120 px', 'White paper compresses very well'],
        ['Thumb impression', '200×200 to 240×240 px', 'Keep ridges dark and sharp'],
        ['Small photo', '150×180 to 200×230 px', 'Larger photos lose detail at 10KB'],
      ],
      caption: 'Use the exact pixel size your form lists, if it gives one.',
    },
    fixes: {
      heading: 'Still over 10KB, or too blurry? Try these',
      items: [
        { href: '/tools/signature-resize-10kb-to-20kb', label: 'Form says 10KB to 20KB?', description: 'Use the range page so the file lands above the minimum as well as below the maximum.' },
        { href: '/guides/how-to-scan-signature', label: 'Photograph the signature again', description: 'Daylight, black ink, white paper and a straight-on shot shrink far better than a shadowy photo.' },
        { href: '/guides/kb-pixels-dpi-explained', label: 'Understand KB, pixels and DPI', description: 'Why pixel size, not DPI, decides how small the file can get.' },
        { href: '/tools/heic-to-jpg', label: 'iPhone photo will not open?', description: 'Convert HEIC to JPG first, then resize it to 10KB here.' },
      ],
    },
    steps: [
      'Upload a JPG, PNG, WebP, or iPhone HEIC image.',
      'Keep 10KB selected, or enter the exact maximum from your form.',
      'Set width and height in pixels and crop tightly around the signature or face.',
      'Process and check the actual KB before downloading.',
    ],
    tips: {
      heading: 'Tips for a readable 10KB file',
      items: [
        'Crop away empty paper — fewer pixels leaves more bytes for the ink.',
        'Use black ink on plain white paper and keep paper cleanup on.',
        'For photos, reduce the pixel size before lowering quality.',
        'If the form also has a minimum (such as 4KB or 5KB), do not shrink the pixels too far.',
      ],
    },
    faq: [
      { q: 'How do I reduce a photo to 10KB?', a: 'Upload it, keep 10KB selected, set a small pixel size such as 200×230, crop, and process. KbSnap finds the highest JPEG quality that fits.' },
      { q: 'Why does my 10KB photo look blurry?', a: 'The pixel size is too large for 10KB. Reduce the width and height, or check whether your form allows 20KB.' },
      { q: 'Can I resize a signature to 10KB?', a: 'Yes. Signatures are ideal for 10KB. Crop tightly and keep paper cleanup on so the background turns clean white.' },
      { q: 'Can I convert PNG or HEIC to a 10KB JPG?', a: 'Yes. PNG, WebP, and iPhone HEIC images are converted to JPG automatically.' },
      { q: 'Is there a watermark?', a: 'No. KbSnap is free, with no watermark and no signup.' },
      { q: 'Is my image uploaded?', a: 'No. Resizing and compression run in your browser.' },
    ],
    related: without(IMAGE_RELATED, 'resize-image-to-10kb'),
  },
  {
    slug: 'resize-image-to-30kb',
    breadcrumb: 'Resize Image to 30KB',
    title: 'Resize Image to 30KB Online Free — No Upload | KbSnap',
    description:
      'Compress a photo or signature to under 30KB for exam and job forms. Crop, set exact pixels, and download a JPG in your browser. Free and private.',
    keywords: ['resize image to 30kb', 'compress image to 30kb', 'photo size 30kb', 'jpg to 30kb', 'reduce photo to 30kb'],
    h1: 'Resize Image to 30KB Online',
    intro:
      'Upload a photo or signature, keep 30KB selected, and download a JPG that fits your form’s limit. Everything runs on your device.',
    tool: {
      kind: 'image',
      initialTarget: { width: 400, height: 400, targetKB: 30 },
      quickTargets: [20, 30, 50],
      preserveOriginalDimensions: true,
      downloadName: 'kbsnap-30kb',
    },
    why: {
      heading: 'Where the 30KB limit is used',
      paragraphs: [
        'Some state recruitment boards, police recruitment portals, and university forms cap photos or signatures at 30KB. It sits between the strict 20KB signature limit and the common 50KB photo limit.',
        'At 30KB a passport-style photo around 200×230 to 300×400 px stays sharp, and signatures look very clean. Large phone photos should be reduced in pixels first.',
      ],
    },
    table: {
      heading: 'What fits well in 30KB',
      headers: ['Image type', 'Suggested size', 'Expected quality'],
      rows: [
        ['Passport-style photo', '200×230 to 300×400 px', 'Clear face and natural colours'],
        ['Signature', 'Up to 350×150 px', 'Very clean'],
        ['Small ID or document crop', 'Up to 600 px wide', 'Readable large text'],
      ],
      caption: 'Always match the pixel size in your notification.',
    },
    steps: [
      'Upload a JPG, PNG, WebP, or HEIC image.',
      'Keep 30KB selected, or type your form’s maximum.',
      'Enter the required width and height and position the crop.',
      'Process, confirm the size, and download the JPG.',
    ],
    tips: {
      heading: 'Tips for photos under 30KB',
      items: [
        'Use a plain light background — busy backgrounds use more bytes.',
        'Face the camera in even daylight to avoid grainy shadows.',
        'Crop so your face fills most of the frame.',
        'If the form lists a minimum size, stay a little above it.',
      ],
    },
    faq: [
      { q: 'How do I make my photo less than 30KB?', a: 'Upload it, keep 30KB, set the pixel size your form needs, and process. KbSnap compresses to the best quality that fits under 30KB.' },
      { q: 'What size should a 30KB photo be in pixels?', a: 'Common sizes are 200×230 px and 300×400 px, but use the exact size from your notification.' },
      { q: 'Can I resize a signature to 30KB?', a: 'Yes. Signatures fit easily; you can also use the signature tools for paper cleanup.' },
      { q: 'Does it work with iPhone photos?', a: 'Yes. HEIC photos are converted to JPG and orientation is corrected.' },
      { q: 'Is it free?', a: 'Yes — no signup, no watermark, no daily limit.' },
      { q: 'Is my photo uploaded?', a: 'No. It is processed in your browser.' },
    ],
    related: without(IMAGE_RELATED, 'resize-image-to-30kb'),
  },
  {
    slug: 'resize-image-to-200kb',
    breadcrumb: 'Resize Image to 200KB',
    title: 'Resize Image to 200KB Online Free — Scans & Clear Photos',
    description:
      'Bring a phone photo or scan under 200KB and keep it sharp. See when 200KB is only the upper limit (NEET, JEE, UGC-NET photos) and what to do instead. Free.',
    keywords: ['resize image to 200kb', 'compress image to 200kb', 'photo to 200kb', 'reduce image size to 200kb', 'jpg 200kb'],
    h1: 'Resize Image to 200KB Online',
    intro:
      'A 200KB limit leaves plenty of room. A full-page scan or a 1600-pixel photo can stay sharp under it. The tool below is set to 200KB and keeps your image’s pixel size. Below: when 200KB is only the upper limit of a range, and what to do if a file still comes out too big.',
    updated: '2026-10-09',
    tool: {
      kind: 'image',
      initialTarget: { width: 1600, height: 1600, targetKB: 200 },
      quickTargets: [100, 200, 500],
      preserveOriginalDimensions: true,
      downloadName: 'kbsnap-200kb',
    },
    toolNote: 'The original width and height are kept unless you change them. The KB size is checked before you download.',
    why: {
      heading: '200KB is a ceiling, not a target',
      paragraphs: [
        'When a form says “up to 200KB” or “10–200KB”, any file inside that range is accepted. Nothing makes a file at 195KB better than one at 80KB, and squeezing every last KB out of the limit gains nothing. What matters is that the file is readable and keeps whatever else the form asks for: pixel size, background, or how much of the frame your face fills.',
        'Most phone photos are 2–5MB, so getting under 200KB mostly means saving the JPEG at a lower quality, often without any visible change. Only very detailed or very large images, such as a 12-megapixel photo of a textured certificate, also need fewer pixels. If you have to shrink the pixels, a width of about 1600 px for a photo or 1400–1800 px for an A4 scan is still sharp at 200KB.',
      ],
    },
    guide: [
      {
        heading: 'Exam photos with a 200KB upper limit',
        paragraphs: [
          'Several National Testing Agency exams accept a photo between 10KB and 200KB. A file size in range is only half the rule. The bulletins also ask for a recent passport-size photo with a white background and your face, ears visible and without a mask, covering most of the frame. A wide 1600-pixel phone photo compressed to 200KB passes the size check but can still be rejected for framing.',
          'For these exams use the exam page linked in the table below instead of this generic tool. It opens a crop box with the right shape for a passport photo and checks the KB range. Each exam page shows when its preset was last checked against the official bulletin.',
        ],
      },
      {
        heading: 'Documents that fit comfortably at 200KB',
        paragraphs: [
          'For a document uploaded as an image, 200KB is enough for a whole A4 page with small print: a marksheet, a degree certificate, a caste or income certificate, or both sides of an ID card side by side. Crop to the paper edge before you compress. A dark table or bed sheet around the page costs bytes and makes the text smaller once the image is scaled down.',
          'If the form wants several pages in one file, it almost always wants a PDF, not an image. Combine page photos with JPG to PDF, or compress an existing PDF with Compress PDF to 200KB. Both are linked below.',
          'Before uploading, open the downloaded file and zoom in on the smallest print, such as a roll number, a date or a seal. If you can read it on your phone screen, the person checking your form can too. If not, crop tighter or raise the width before you compress again.',
        ],
      },
    ],
    table: {
      heading: 'Exams where the photo limit tops out at 200KB',
      headers: ['Exam', 'KbSnap photo preset'],
      rows: [],
      examColumns: ['photo'],
      caption: 'Limits and presets are from each exam page, which shows when it was last checked against the official bulletin. Confirm in the current bulletin before you apply.',
    },
    examIds: ['neet-ug', 'jee-main', 'ugc-net'],
    fixes: {
      heading: 'Still over 200KB? Try these in order',
      items: [
        { href: '/tools/resize-image-to-kb', label: 'Lower the width, not just the quality', description: 'Set the width to about 1600 px for a photo or 1400 px for a scan, then compress again. Fewer pixels keep detail better than very low JPEG quality.' },
        { href: '/guides/scan-documents-with-phone', label: 'Crop and rescan the document', description: 'Crop to the paper edge and shoot in even light. Shadows and background texture are what make scans heavy.' },
        { href: '/tools/heic-to-jpg', label: 'Convert iPhone HEIC photos first if your form rejects them', description: 'This tool already reads HEIC. Use the converter if you only need a JPG copy without resizing.' },
        { href: '/tools/jpg-to-pdf', label: 'Several pages? Make one PDF instead', description: 'Combine the page photos into a single PDF with a 200KB limit rather than forcing them into one image.' },
      ],
    },
    steps: [
      'Choose your photo or scan (JPG, PNG, WebP or iPhone HEIC).',
      'Leave 200KB selected, or type the exact limit printed in your form.',
      'Keep the original size, or enter the width and height your form asks for.',
      'Process, zoom in to check the result, then download.',
    ],
    tips: {
      heading: 'Getting the most out of 200KB',
      items: [
        'If your form gives a range such as 10–200KB, anywhere inside it is fine. Don’t chase 199KB.',
        'Shoot documents from directly above so the text lines stay straight and need no rotation.',
        'Turn off your camera’s HDR or beauty filter for document photos. It adds texture that costs bytes.',
        'Keep the original file. Compress a fresh copy if you need to try a different size.',
      ],
    },
    faq: [
      { q: 'Is it better to be close to 200KB or well under it?', a: 'Either is fine as long as the file is inside the stated range. A clear 90KB file is better than a 199KB file that only just fits, and it leaves room if the portal adds a little when it saves the upload.' },
      { q: 'My exam says 10–200KB. Can I use this page?', a: 'It will get the size right, but exam photos also have framing and background rules. For NEET UG, JEE Main or UGC-NET, use the exam page linked in the table. It crops to a passport-photo shape and checks the range.' },
      { q: 'What resolution should a 200KB photo have?', a: 'Up to about 1600 pixels on the long side stays sharp at 200KB. If the form gives exact pixel dimensions, enter those instead, and the tool compresses to fit both the pixels and the KB limit.' },
      { q: 'Why is my 200KB image still blurry?', a: 'The original was probably very large or full of fine texture, so it was squeezed hard. Lower the width to about 1600 px first and compress again. Fewer pixels at a higher quality look sharper than many pixels at a low one.' },
      { q: 'Can I turn an iPhone photo into a 200KB JPG?', a: 'Yes. Choose the HEIC file directly. It is converted to JPG and compressed to 200KB on your device in one step.' },
      { q: 'Does the image leave my phone or computer?', a: 'No. Resizing and compression happen in your browser, and the file is never sent to KbSnap.' },
    ],
    related: [
      ...without(IMAGE_RELATED, 'resize-image-to-200kb'),
      { href: '/tools/compress-pdf-to-200kb', label: 'Compress PDF to 200KB', description: 'When the form needs a PDF instead.' },
    ],
  },
  {
    slug: 'compress-pdf-to-50kb',
    breadcrumb: 'Compress PDF to 50KB',
    title: 'Compress PDF to 50KB Online Free — No Upload | KbSnap',
    description:
      'Reduce a one- or two-page PDF to 50KB or less for strict government and scholarship portals. Runs in your browser; the size is shown before download.',
    keywords: ['compress pdf to 50kb', 'reduce pdf size to 50kb', 'pdf to 50kb', 'pdf under 50kb', 'compress certificate pdf 50kb'],
    h1: 'Compress PDF to 50KB Online',
    intro:
      'Shrink a single certificate or ID proof PDF to 50KB for strict upload limits. KbSnap compresses on your device and shows the new size before you download.',
    tool: { kind: 'pdf', initialTargetKB: 50 },
    toolNote: '50KB is a very small target. It works best for one or two scanned pages.',
    why: {
      heading: 'Is 50KB realistic for your PDF?',
      paragraphs: [
        'A 50KB PDF limit is used by some scholarship, state recruitment, and university portals for single documents such as a caste certificate, income certificate, or ID proof.',
        'To reach 50KB, each page is turned into a compressed image. One cleanly scanned page usually stays readable; two pages get about 25KB each; longer documents will lose detail and may not reach 50KB at all.',
      ],
    },
    table: {
      heading: 'What to expect at 50KB',
      headers: ['PDF type', 'Pages', 'Likely result'],
      rows: [
        ['Scanned certificate', '1', 'Readable'],
        ['ID proof (front and back)', '2', 'Readable if cleanly scanned'],
        ['Multi-page document', '3+', 'Use 100KB or 200KB instead'],
      ],
    },
    steps: [
      'Tap to choose your PDF (up to 50MB).',
      'Keep 50KB selected, or pick another target.',
      'Press Compress and wait for page-by-page processing.',
      'Check that the new size is under 50KB and download.',
    ],
    tips: {
      heading: 'Getting a readable PDF under 50KB',
      items: [
        'Upload only the page the form asks for.',
        'Rescan in black and white or high contrast if the original is a dark colour scan.',
        'Crop away scanner borders before making the PDF.',
        'If text becomes hard to read, check whether 100KB is allowed.',
      ],
    },
    faq: [
      { q: 'How do I compress a PDF to 50KB?', a: 'Upload the PDF, keep the 50KB target, press Compress, and download once the result shows it is under 50KB.' },
      { q: 'Why can’t my PDF reach 50KB?', a: 'It has too many pages or very detailed images. Remove extra pages or use a larger limit if the portal allows it.' },
      { q: 'Will the text still be readable?', a: 'For a single cleanly scanned page, usually yes. Zoom into the result before uploading.' },
      { q: 'Can I make a 50KB PDF from a photo?', a: 'Yes — use JPG to PDF under 50KB, which starts from the image directly.' },
      { q: 'Is my PDF uploaded?', a: 'No. It is compressed in your browser.' },
      { q: 'Does it work on mobile?', a: 'Yes, in current Android and iPhone browsers.' },
    ],
    related: [
      ...without(PDF_RELATED, 'compress-pdf-to-50kb'),
      { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Start from the main converter instead of a keyword-only variant.' },
    ],
  },
  {
    slug: 'compress-pdf-to-300kb',
    breadcrumb: 'Compress PDF to 300KB',
    title: 'Compress PDF to 300KB Online Free — Long Documents | KbSnap',
    description:
      'Reduce a multi-page PDF to 300KB for exam, scholarship and job portals. Typed text stays selectable when shrinking images alone is enough. Free, no upload.',
    keywords: ['compress pdf to 300kb', 'reduce pdf size to 300kb', 'pdf to 300kb', 'pdf under 300kb', 'compress pdf for scholarship'],
    h1: 'Compress PDF to 300KB Online',
    intro:
      'Bring a longer PDF — combined mark sheets, experience letters, or several certificates — under 300KB. The tool is already set to 300KB and runs on your device. Below: how many pages fit, what to do if you are starting from photos, and what to try if the file stays too big.',
    updated: '2026-10-09',
    tool: { kind: 'pdf', initialTargetKB: 300 },
    toolNote: '300KB is a best-effort target. The size is checked and shown before you download.',
    why: {
      heading: 'When 300KB is the limit',
      paragraphs: [
        'A 300KB limit usually signals that the form expects more than one page in the file: all semester mark sheets together, an ID proof with its address page, or a set of experience letters. Your form decides the exact limit and which pages to include, so use the number printed in its instructions.',
        'At 300KB a ten-page scan still gets about 30KB per page, which keeps normal print readable. Short PDFs of one to three pages keep close to their original quality, so if your file has only a page or two, try compressing less aggressively first and see whether it already fits.',
      ],
    },
    guide: [
      {
        heading: 'Starting from photos, not a PDF?',
        paragraphs: [
          'Many people searching for a 300KB PDF actually have phone photos of their documents, not a PDF yet. In that case do not build a large PDF first and then compress it. Use the JPG to PDF converter, add the photos in the order the form lists, and choose the 300KB limit there. It lowers JPEG quality and, if needed, resolution while it builds the file, which usually gives sharper pages than compressing a finished PDF afterwards.',
          'If you already have a PDF and only need to add one or two photos to it, merge them first and compress the combined file once. Compressing each piece and merging afterwards often lands slightly over the limit, because every piece carries its own overhead.',
        ],
      },
      {
        heading: 'How KbSnap gets a PDF under 300KB',
        paragraphs: [
          'The tool first tries the gentle route: it re-encodes only the photos and scans embedded in the PDF and leaves the text alone, so typed text stays selectable and searchable. Digitally issued certificates often reach 300KB this way with no visible change.',
          'If that is not enough, it renders each page as an image and searches for the highest quality that keeps the whole file under 300KB. The result screen tells you which of the two methods was used. If the text is no longer selectable, the pages still look the same; they are simply pictures of the text now, exactly like a scanned document.',
        ],
      },
      {
        heading: 'Checking a long PDF before you upload it',
        paragraphs: [
          'With eight or more pages, problems hide in the middle of the file. Scroll through every page of the result, not just the first, and zoom in on registration numbers, dates, seals and signatures. The heaviest page, usually a colour photo-scan, is the one most likely to blur.',
          'Also confirm the page count and order. A form that asks for one combined file is often checked by a person who expects the documents in the order the form lists them. Nothing is uploaded while you try, so you can remove a page or rescan one and compress again as often as you need.',
        ],
      },
    ],
    table: {
      heading: 'Approximate size per page at 300KB',
      headers: ['Pages', 'Approx. KB per page', 'Readability'],
      rows: [
        ['1–3', '100–300KB', 'Excellent'],
        ['4–8', '38–75KB', 'Good'],
        ['9–15', '20–33KB', 'Fair — check small text'],
        ['16+', 'Under 20KB', 'Split the file or ask whether separate uploads are allowed'],
      ],
    },
    fixes: {
      heading: 'Still over 300KB? Try these in order',
      items: [
        { href: '/tools/split-pdf', label: 'Remove pages the form does not ask for', description: 'Split out blank backs, instruction sheets and duplicate copies, then compress what is left.' },
        { href: '/guides/scan-documents-with-phone', label: 'Rescan colour pages in greyscale', description: 'One colour photo of a certificate can be larger than all the typed pages together.' },
        { href: '/tools/jpg-to-pdf', label: 'Rebuild the PDF from page photos', description: 'Photograph each page and build a new PDF with the 300KB limit selected.' },
        { href: '/tools/merge-pdf', label: 'Merge first, then compress once', description: 'Combine all the documents into one file before compressing, rather than compressing each piece.' },
      ],
    },
    steps: [
      'Arrange the pages in the order the form lists, deleting any it does not ask for.',
      'Choose your PDF file; 300KB is already selected.',
      'Press Compress and follow the page-by-page progress.',
      'Scroll through every page of the result, check the size, and download.',
    ],
    tips: {
      heading: 'Tips for longer PDFs',
      items: [
        'Remove blank pages and duplicate copies first.',
        'Keep the page order the form expects.',
        'Close other apps on low-memory phones for long PDFs.',
        'If the portal allows only 200KB, use the 200KB page — 1KB over is still rejected.',
      ],
    },
    faq: [
      { q: 'How do I reduce my PDF to under 300KB?', a: 'Choose the PDF, keep the 300KB target, press Compress, and download once the size check shows it is under 300KB.' },
      { q: 'How many pages fit in 300KB?', a: 'Up to about eight to ten scanned pages usually stay readable. Typed or digitally issued pages fit many more.' },
      { q: 'How do I make a 300KB PDF from JPG photos?', a: 'Use the JPG to PDF converter, add the photos in order, and pick the 300KB limit. It builds the PDF under 300KB directly, which keeps pages sharper than compressing afterwards.' },
      { q: 'Why is the text sometimes no longer selectable?', a: 'When re-encoding the embedded images is not enough, pages are converted to compressed images to reach the target. The text stays visible, and the result tells you which method was used.' },
      { q: 'My PDF is 280KB. Do I need to compress it?', a: 'No. If it is already under the limit, upload it as it is. Compressing a file that already fits only lowers its quality.' },
      { q: 'Can I compress a password-protected PDF to 300KB?', a: 'Not directly. Open it in your PDF viewer, enter the password, save an unlocked copy, and compress that copy here.' },
    ],
    related: without(PDF_RELATED, 'compress-pdf-to-300kb'),
  },
  {
    slug: 'compress-pdf-to-500kb',
    breadcrumb: 'Compress PDF to 500KB',
    title: 'Compress PDF to 500KB Online Free — No Upload | KbSnap',
    description:
      'Shrink a large PDF to 500KB or less for online applications and email. Keeps long documents readable. Free, browser-based, and private.',
    keywords: ['compress pdf to 500kb', 'reduce pdf size to 500kb', 'pdf to 500kb', 'pdf under 500kb', 'reduce pdf size for email'],
    h1: 'Compress PDF to 500KB Online',
    intro:
      'Reduce a large scanned PDF to 500KB while keeping text clear. Good for long documents, application bundles, and email attachments.',
    tool: { kind: 'pdf', initialTargetKB: 500 },
    toolNote: 'If your PDF is already under 500KB, you do not need to compress it.',
    why: {
      heading: 'Where a 500KB limit comes up',
      paragraphs: [
        'University admissions, visa applications, and some recruitment portals allow 500KB for supporting documents. It also keeps email attachments small enough for slow connections.',
        'With 500KB, even a 15–20 page scan keeps about 25–35KB per page. Short documents stay close to the original appearance.',
      ],
    },
    table: {
      heading: 'Approximate size per page at 500KB',
      headers: ['Pages', 'Approx. KB per page', 'Readability'],
      rows: [
        ['1–5', '100–500KB', 'Excellent'],
        ['6–15', '33–83KB', 'Good'],
        ['16–25', '20–31KB', 'Fair — check small text'],
      ],
    },
    steps: [
      'Choose your PDF (up to 50MB).',
      'Keep 500KB selected, or pick another size.',
      'Press Compress and wait for all pages to finish.',
      'Check the new size and download.',
    ],
    tips: {
      heading: 'Getting the best result',
      items: [
        'Scans from phone apps are often 5–20MB — compression works well on them.',
        'Very long PDFs take longer on older phones; keep the tab open.',
        'Remove pages you do not need to submit.',
        'Check the official instructions for the exact size and format.',
      ],
    },
    faq: [
      { q: 'How do I compress a PDF to 500KB?', a: 'Upload it, keep the 500KB target, press Compress, and download once it is under 500KB.' },
      { q: 'Will my PDF look worse?', a: 'At 500KB most documents look almost the same, and text usually stays selectable because only embedded images are compressed.' },
      { q: 'Can I compress a 10MB or 20MB PDF?', a: 'Yes, files up to 50MB can be compressed in the browser.' },
      { q: 'What if the result is still over 500KB?', a: 'Remove unneeded pages, or split the document if the portal accepts several files.' },
      { q: 'Is my PDF uploaded?', a: 'No. It is processed on your device.' },
      { q: 'Does it work on mobile?', a: 'Yes, on Android and iPhone browsers.' },
    ],
    related: without(PDF_RELATED, 'compress-pdf-to-500kb'),
  },
  {
    slug: 'add-name-date-on-photo',
    breadcrumb: 'Add Name & Date on Photo',
    title: 'Add Name and Date on Photo Online Free — For Exams | KbSnap',
    description:
      'Print your name and date of photo (DD/MM/YYYY) on a passport-size photo for exam forms, then resize and compress to the exact KB. Free, no upload.',
    keywords: ['add name and date on photo', 'name and date on photo', 'photo with name and date', 'date of photo on photo', 'name date on photo for exam'],
    h1: 'Add Name and Date on Photo Online',
    intro:
      'Type your name and the date the photo was taken, choose where it appears, and download a photo resized to your exam’s pixel size and KB limit — in one step.',
    tool: {
      kind: 'image',
      initialTarget: { width: 200, height: 230, targetKB: 50 },
      quickTargets: [20, 50, 100],
      presetsFromExams: 'photo',
      nameDateOverlay: true,
      downloadName: 'kbsnap-photo-name-date',
    },
    toolNote: 'Pick your exam preset or type the pixel size from your notification. The name and date are printed inside that size.',
    why: {
      heading: 'Which forms need the name and date on the photo?',
      paragraphs: [
        'Some recruitment and entrance forms ask for the candidate’s name and the date of photograph printed below the photo. It shows the photo is recent and belongs to you. Always follow the current notification — rules change between years and exams.',
        'SSC has moved to capturing photos live in the application, so many SSC candidates no longer upload a photo file. If your form still asks for an uploaded photo with name and date, use the preset for your exam below.',
      ],
    },
    table: {
      heading: 'Photo presets for popular exams',
      headers: ['Exam', 'Photo (pixels · size)'],
      rows: [],
      examColumns: ['photo'],
      caption: 'Add a name and date only if your notification asks for it. Always confirm with the current official notification.',
    },
    examIds: ['ibps', 'sbi-clerk', 'neet-ug', 'jee-main', 'ctet', 'tnpsc'],
    steps: [
      'Upload a recent photo with a plain light background.',
      'Choose your exam preset or enter the width, height, and KB limit.',
      'Type your name and the date of photo; choose a strip below the photo or text over its bottom edge.',
      'Crop so your face is centred above the text, then process and download.',
    ],
    tips: {
      heading: 'Common mistakes',
      items: [
        'Using today’s date when the photo was taken earlier — enter the actual date of photo.',
        'Name spelled differently from the application form.',
        'Text covering the chin or face — use the strip below the photo instead.',
        'Tiny, unreadable text on very small photos — keep the name short (initials are fine if allowed).',
        'Adding the date to a photo older than the notification allows.',
      ],
    },
    faq: [
      { q: 'How do I add my name and date on a photo for an exam?', a: 'Upload the photo, pick your exam preset or enter the pixel size, type your name and date of photo, and process. KbSnap prints the text and compresses to the KB limit in one step.' },
      { q: 'What date format is used?', a: 'The date is printed as DD/MM/YYYY after “DOP:”, for example DOP: 24/09/2026, and the name in capital letters.' },
      { q: 'Should the text be on the photo or below it?', a: 'Most forms expect it below the face. The “white strip below the photo” option keeps your face fully visible; the overlay option prints over the bottom edge.' },
      { q: 'Can I add only the date or only the name?', a: 'Yes. Leave either field empty and only the other line is printed.' },
      { q: 'Does the photo still meet the pixel size?', a: 'Yes. The name and date are printed inside the width and height you choose, so the final file has exactly those dimensions.' },
      { q: 'Is my photo uploaded?', a: 'No. Everything happens in your browser.' },
    ],
    related: [
      { href: '/tools/ssc-photo-resizer', label: 'SSC photo & signature resizer', description: 'Presets for CGL, CHSL, GD, MTS.' },
      { href: '/tools/resize-image-to-kb', label: 'NEET UG photo resizer', description: 'Use the supported resize tool with the official photo and signature sizes.' },
      { href: '/tools/resize-image-to-50kb', label: 'Resize image to 50KB', description: 'Without name and date.' },
      { href: '/guides/name-and-date-on-exam-photo', label: 'Name and date on photo guide', description: 'Formats and common mistakes.' },
    ],
  },
  {
    slug: 'photo-signature-joiner',
    breadcrumb: 'Photo & Signature Joiner',
    title: 'Photo & Signature Joiner — Merge Into One JPG in KB | KbSnap',
    updated: '2026-10-09',
    description:
      'Join your photo and signature into one JPG for exam and bank forms. Stack or place side by side, set exact pixels, and compress to your KB limit. No upload.',
    keywords: ['photo and signature joiner', 'merge photo and signature', 'join photo and signature online', 'photo signature combine', 'photo and sign merger'],
    h1: 'Photo and Signature Joiner',
    intro:
      'Add your photo and your signature, choose a layout, and download one combined JPG at the exact size and KB your form allows — all in your browser.',
    tool: { kind: 'photo-signature-joiner' },
    toolNote: 'The photo is cropped from the centre to fill its area; the signature is scaled to fit without stretching.',
    why: {
      heading: 'When do forms ask for a combined photo and signature?',
      paragraphs: [
        'Some recruitment, admission, and bank forms have a single upload box for “photo with signature”. The file must contain both images and still meet the pixel size and KB limit.',
        'Joining them yourself in a photo editor is slow and often breaks the size limit. KbSnap places the signature neatly below or beside the photo, cleans the paper background, and compresses the result in one step.',
      ],
    },
    table: {
      heading: 'Choosing a layout',
      headers: ['Layout', 'Typical size', 'Best for'],
      rows: [
        ['Photo above signature', '350×450 px', 'Most forms with one combined upload box'],
        ['Small stacked', '200×300 px', 'Strict size limits (20–30KB)'],
        ['Photo beside signature', '600×300 px', 'Wide upload boxes and ID-style cards'],
      ],
      caption: 'Always use the width, height, and KB limit from your notification if it lists them.',
    },
    steps: [
      'Add a clear passport-style photo and a signature on white paper.',
      'Pick a layout preset or type the width and height in pixels.',
      'Adjust the photo share, KB limit, border, and signature cleanup.',
      'Press “Join photo & signature”, check the preview and size, and download the JPG.',
    ],
    tips: {
      heading: 'Tips for a clean combined image',
      items: [
        'Sign with a black pen on plain white paper and crop close to the signature.',
        'Use a photo with a plain light background.',
        'Increase the photo share if your face looks too small.',
        'For strict limits, reduce the pixel size before lowering the KB limit.',
      ],
    },
    faq: [
      { q: 'How do I join my photo and signature into one image?', a: 'Add both images, choose a layout or size, set the KB limit, and press “Join photo & signature”. Download the JPG once it shows “Ready to download”.' },
      { q: 'Can I place the signature beside the photo?', a: 'Yes. Choose “Photo beside signature” in Layout.' },
      { q: 'Will my signature be stretched?', a: 'No. The signature is scaled to fit its area while keeping its shape; the photo is cropped from the centre to fill its area.' },
      { q: 'Can I compress the combined image to 50KB?', a: 'Yes. Set “Maximum file size (KB)” to 50 and KbSnap finds the best quality under that limit.' },
      { q: 'Which format is the result?', a: 'A JPG, which almost every exam and bank portal accepts.' },
      { q: 'Are my photo and signature uploaded?', a: 'No. They are combined on your device and never sent to KbSnap.' },
    ],
    related: [
      { href: '/tools/signature-resize-10kb-to-20kb', label: 'Signature resize 10KB–20KB', description: 'Separate signature upload.' },
      { href: '/tools/resize-image-to-50kb', label: 'Resize image to 50KB', description: 'Separate photo upload.' },
      { href: '/tools/add-name-date-on-photo', label: 'Add name & date on photo', description: 'Print name and DOP on the photo.' },
      { href: '/tools/passport-size-photo-maker', label: 'Passport size photo maker', description: 'Print sheets for studio-style photos.' },
    ],
  },
  {
    slug: 'passport-size-photo-maker',
    breadcrumb: 'Passport Size Photo Maker',
    title: 'Passport Size Photo Maker Online — 35×45 mm, A4 & 4×6 Sheets',
    updated: '2026-10-09',
    description:
      'Make a passport-size photo (35×45 mm, 2×2 inch, or custom) and a printable A4 or 4×6 sheet at 300 DPI. Also download a KB-compressed JPG. Free, no upload.',
    keywords: ['passport size photo maker', 'passport size photo online', 'passport photo print sheet', '35x45 photo maker', 'passport photo a4 sheet'],
    h1: 'Passport Size Photo Maker Online',
    intro:
      'Crop your photo to passport size, download a digital JPG for online forms, or make a print-ready A4 or 4×6 sheet with multiple copies and cutting guides.',
    tool: { kind: 'passport-photo' },
    toolNote: 'Background removal is not included — take the photo against a plain white or light wall.',
    why: {
      heading: 'Common passport-size photo sizes',
      paragraphs: [
        '“Passport size” usually means 35×45 mm in India and many other countries, while US visas and some applications use a 2×2 inch (51×51 mm) square. Stamp-size photos (25×35 mm) are used on some forms and ID cards.',
        'Printed photos are made at 300 DPI, so a 35×45 mm photo is 413×531 pixels. Requirements change and differ between documents — always check the official instructions for the document you are applying for.',
      ],
    },
    guide: [
      {
        heading: 'Taking a photo at home that looks like a studio print',
        paragraphs: [
          'You do not need a studio to get a usable passport-size photo. Stand about half a metre in front of a plain white or very light wall and face a window, so daylight falls evenly on your face and does not throw a shadow behind you. Ask someone else to take the picture from about one and a half metres away, with the phone held at your eye level. Selfies are taken too close and make the nose look larger and the face slightly distorted.',
          'Use the normal photo mode rather than portrait mode, beauty filters or HDR effects, which can blur the edges of your hair or change your skin tone. Keep your expression neutral, your mouth closed and your head straight, and make sure your hair does not hide your eyebrows or eyes.',
        ],
      },
      {
        heading: 'Digital JPG or print sheet: which one do you need?',
        paragraphs: [
          'Online forms want a digital file. Choose the size, then pick a KB limit such as 50KB or 100KB under Digital photo; KbSnap crops to the exact pixel size and compresses the JPG until it fits. For an offline form, an office counter or a document that needs pasted photos, make a print sheet instead. Thirty 35×45 mm copies fit on one A4 page, or six on 4×6 inch photo paper, a size most photo shops can print.',
          'When you print at home or at a shop, ask for the file to be printed at actual size or 100%. “Fit to page” enlarges the sheet slightly, and every photo then comes out a little bigger than 35×45 mm. Cut along the light grey guide lines with a ruler and a sharp blade for straight edges.',
        ],
      },
      {
        heading: 'Checking the result before you use it',
        paragraphs: [
          'Zoom in on the downloaded file and check that your face is sharp, evenly lit and roughly centred, with a little space above your head. If the background looks grey, use the brightness slider slightly and create the photo again. Keep the original photo on your phone so you can make another size later without retaking it.',
        ],
      },
    ],
    table: {
      heading: 'Sizes in pixels at 300 DPI',
      headers: ['Size', 'Pixels (300 DPI)', 'Copies per A4 / 4×6'],
      rows: [
        ['35×45 mm', '413×531 px', '30 / 6'],
        ['51×51 mm (2×2 inch)', '600×600 px', '15 / 2'],
        ['25×35 mm', '295×413 px', '49 / 9'],
      ],
      caption: 'Copy counts include a 5 mm page margin and 2 mm gap between photos.',
    },
    steps: [
      'Take a front-facing photo against a plain light wall in even daylight.',
      'Upload it and choose the photo size (or enter a custom size in mm).',
      'Zoom and drag so your head and the top of your shoulders fill the frame.',
      'Download a digital JPG under your KB limit, or a print sheet as JPG or PDF.',
    ],
    tips: {
      heading: 'Tips for an accepted passport photo',
      items: [
        'Look straight at the camera with a neutral expression and both ears visible where required.',
        'Avoid shadows on your face and behind you — face a window.',
        'Remove glasses and caps unless the instructions allow them.',
        'Print the sheet at 100% / “actual size”, not “fit to page”.',
        'Use glossy or matte photo paper for studio-like prints.',
      ],
    },
    faq: [
      { q: 'How do I make a passport size photo online?', a: 'Upload a front-facing photo, choose 35×45 mm (or your required size), crop, and download the JPG or a print sheet.' },
      { q: 'How many passport photos fit on an A4 sheet?', a: 'Thirty 35×45 mm photos fit on A4 with margins and gaps. You can also choose fewer copies.' },
      { q: 'Can I print 4×6 inch photo sheets?', a: 'Yes. Choose “4×6 inch photo paper” — six 35×45 mm photos fit on one sheet.' },
      { q: 'Can I get a passport photo under 50KB for an online form?', a: 'Yes. Pick 50KB under “Digital photo” and press Create photo.' },
      { q: 'Does it remove or change the background?', a: 'No. Take the photo against a plain white or light wall; the brightness slider can lighten it slightly.' },
      { q: 'Is my photo uploaded?', a: 'No. The photo and print sheet are created in your browser.' },
    ],
    related: [
      { href: '/tools/resize-image-to-50kb', label: 'Resize image to 50KB', description: 'Exam photo uploads.' },
      { href: '/tools/resize-image-to-kb', label: 'Resize image in KB', description: 'Any KB limit and pixel size.' },
      { href: '/tools/photo-signature-joiner', label: 'Photo & signature joiner', description: 'One combined upload image.' },
      { href: '/tools/add-name-date-on-photo', label: 'Add name & date on photo', description: 'Name and DOP below the photo.' },
    ],
  },
  {
    slug: 'merge-pdf-under-200kb',
    breadcrumb: 'Merge PDF Under 200KB',
    title: 'Merge PDF Under 200KB — Combine PDFs & Images Free | KbSnap',
    description:
      'Combine certificates, marksheets and ID scans into one PDF under 200KB. Mix PDFs and JPG photos, set the page order, and download. Free, nothing uploaded.',
    keywords: ['merge pdf under 200kb', 'combine pdf under 200kb', 'merge pdf 200kb', 'combine certificates into one pdf', 'merge pdf and jpg'],
    h1: 'Merge PDF Under 200KB',
    intro:
      'Many portals ask for all certificates in a single PDF under 200KB. Add your PDFs and photos, put them in order, and KbSnap merges them — compressing only if the result is over the limit.',
    tool: { kind: 'merge-pdf', initialMaxKB: 200 },
    toolNote: 'Merging is lossless when the result already fits. If it has to be compressed, pages become images and text is no longer selectable.',
    why: {
      heading: 'Why one PDF under 200KB is hard',
      paragraphs: [
        'Recruitment and admission portals often have a single upload slot for “all educational certificates” or “identity and address proof”, capped at 200KB. Each phone scan can be 1–3MB on its own, so simply joining them overshoots the limit many times over.',
        'KbSnap first copies every PDF page as-is, which keeps text crisp. Only when the merged file is too big does it re-render the pages and lower image quality, then resolution, until the file fits — and it always shows the final size before you download.',
      ],
    },
    table: {
      heading: 'How many pages fit in 200KB?',
      headers: ['Pages', 'Budget per page', 'What to expect'],
      rows: [
        ['1–2 pages', '100–200KB', 'Sharp, easily readable scans'],
        ['3–4 pages', '50–65KB', 'Readable for clean, well-lit documents'],
        ['5+ pages', 'under 40KB', 'Small print blurs — check if the portal allows more'],
      ],
      caption: 'Estimates for phone photos of documents. Digital (text) PDFs are far smaller.',
    },
    steps: [
      'Add your PDFs and document photos (JPG, PNG, WebP or HEIC).',
      'Use the arrows to put pages in the order the form asks for.',
      'Keep 200KB selected, or pick another limit.',
      'Press Merge, check the page count and size, then download.',
    ],
    tips: {
      heading: 'Tips for a small merged PDF',
      items: [
        'Crop photos to the paper edges before adding them.',
        'Use digital PDFs (from DigiLocker or the issuing site) instead of photos where possible — they are tiny.',
        'Scan in good light; grainy photos need more bytes.',
        'Leave out blank back sides and duplicate pages.',
      ],
    },
    faq: [
      { q: 'How do I merge PDFs into one file under 200KB?', a: 'Add all files, arrange them, keep 200KB selected and press Merge. KbSnap merges losslessly first and compresses only if needed.' },
      { q: 'Can I merge JPG photos with PDFs?', a: 'Yes. Each image becomes one A4 page in the position you choose.' },
      { q: 'Will my text stay selectable?', a: 'Yes, if the merged PDF already fits the limit. If it has to be compressed, pages are converted to images.' },
      { q: 'What about password-protected PDFs?', a: 'They cannot be merged. Open the file in your PDF viewer, remove the password, and add it again.' },
      { q: 'Is there a page limit?', a: 'You can merge up to 300 pages. Size limits apply to up to 60 pages.' },
      { q: 'Are my files uploaded?', a: 'No. Files are merged in your browser and never leave your device.' },
    ],
    related: [
      { href: '/tools/merge-pdf', label: 'Merge PDF (no size limit)', description: 'Lossless merge of any number of pages.' },
      { href: '/tools/compress-pdf-to-200kb', label: 'Compress PDF to 200KB', description: 'Shrink a single PDF.' },
      { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Only images? Convert them directly with a size limit.' },
      { href: '/tools/compress-pdf-to-100kb', label: 'Compress PDF to 100KB', description: 'Stricter certificate limits.' },
    ],
  },
  ...[100, 200].map((kb): LandingPage => ({
    slug: `pdf-to-jpg-under-${kb}kb`,
    breadcrumb: `PDF to JPG Under ${kb}KB`,
    title: `PDF to JPG Under ${kb}KB Online — Free, No Upload | KbSnap`,
    description: `Convert PDF pages to JPG images under ${kb}KB each — for portals that only accept image uploads. Pick pages and resolution, download as ZIP. Free, no upload.`,
    keywords: [`pdf to jpg under ${kb}kb`, `pdf to jpg ${kb}kb`, `convert pdf to jpg below ${kb}kb`, `pdf to image ${kb}kb`, 'certificate pdf to jpg'],
    h1: `PDF to JPG Under ${kb}KB`,
    intro: `Some forms accept only JPG uploads, capped at ${kb}KB. Add your PDF, choose the pages, and KbSnap turns each page into a JPG that fits — lowering quality first and resolution only if needed.`,
    tool: { kind: 'pdf-to-jpg', initialMaxKB: kb },
    toolNote: `Each page becomes its own JPG under ${kb}KB. The size of every image is shown before you download.`,
    why: {
      heading: 'When a portal wants a JPG instead of a PDF',
      paragraphs: [
        'Caste, income and domicile certificates from DigiLocker or e-District sites usually download as PDFs, but many scholarship and recruitment portals only accept JPG uploads with a strict KB limit.',
        `KbSnap renders each page at the resolution you choose, then finds the highest JPEG quality that stays under ${kb}KB. If a detailed page still does not fit, it reduces the image size step by step so text stays as readable as possible.`,
      ],
    },
    table: {
      heading: 'Which resolution should I choose?',
      headers: ['Resolution', 'A4 page size', 'Best for'],
      rows: [
        ['72 DPI', '595×842 px', 'Very small limits, screen viewing'],
        ['150 DPI', '1240×1754 px', 'Most form uploads (default)'],
        ['300 DPI', '2480×3508 px', 'Printing or tiny text'],
      ],
      caption: `With a ${kb}KB limit, KbSnap reduces the pixels automatically when a page is too detailed.`,
    },
    steps: [
      'Choose your PDF.',
      'Keep All pages, or choose pages such as 1-2.',
      `Keep ${kb}KB selected and press Convert.`,
      'Download each JPG, or all pages as a ZIP.',
    ],
    tips: {
      heading: 'Tips for readable JPGs',
      items: [
        'Use the original digital PDF rather than a scan of a printout.',
        'Convert only the pages the form asks for.',
        'If text looks soft, try 150 DPI instead of 300 — fewer pixels leave more bytes for quality.',
        'Zoom into the preview before uploading.',
      ],
    },
    faq: [
      { q: `How do I convert a PDF to JPG under ${kb}KB?`, a: `Add the PDF, keep ${kb}KB selected, and press Convert. Each page is saved as its own JPG under the limit.` },
      { q: 'Can I convert only one page?', a: 'Yes. Choose “Choose pages” and type the page number, or a range like 2-3.' },
      { q: 'Does it work with password-protected PDFs?', a: 'No. Remove the password in your PDF viewer first, then add the file again.' },
      { q: 'Can I get PNG instead of JPG?', a: 'Yes. Choose PNG under Format. PNG is lossless but much larger than JPG.' },
      { q: 'Why do I get several JPG files?', a: 'A JPG holds one page. Multi-page PDFs become one image per page — download them one by one or together as a ZIP.' },
      { q: 'Is my PDF uploaded?', a: 'No. Pages are rendered and converted in your browser.' },
    ],
    related: [
      { href: '/tools/pdf-to-jpg', label: 'PDF to JPG (any size)', description: 'Full-quality images at 72–300 DPI.' },
      { href: `/tools/compress-pdf-to-${kb}kb`, label: `Compress PDF to ${kb}KB`, description: 'Portal accepts PDFs? Keep it as a PDF.' },
      { href: '/tools/image-compressor', label: 'Image Compressor', description: 'Already have JPGs? Shrink them in bulk.' },
    ],
  })),
  {
    slug: 'pdf-to-png',
    breadcrumb: 'PDF to PNG',
    title: 'PDF to PNG Converter Online Free — No Upload | KbSnap',
    description:
      'Convert PDF pages to lossless PNG images at 72, 150 or 300 DPI. Pick the pages you need and download them one by one or as a ZIP. Free, runs in your browser.',
    keywords: ['pdf to png', 'pdf to png converter', 'convert pdf to png', 'pdf page to png', 'pdf to png high quality'],
    h1: 'PDF to PNG Converter',
    intro:
      'Turn PDF pages into sharp PNG images with no compression artefacts — ideal for diagrams, screenshots, slides and documents you want to edit or annotate.',
    tool: { kind: 'pdf-to-jpg', initialMaxKB: null, format: 'png' },
    toolNote: 'PNG is selected for you. Switch Format to JPG if you need much smaller files for an upload form.',
    why: {
      heading: 'When PNG is better than JPG',
      paragraphs: [
        'PNG stores every pixel exactly, so thin lines, small text and flat colours stay crisp. JPG saves space by blurring fine detail slightly, which shows up as fuzzy edges around text and lines.',
        'That makes PNG the better choice for charts, forms, slides, maps and anything you plan to crop, mark up or place in another document. For photos or strict KB limits, JPG is usually the better fit.',
      ],
    },
    guide: [
      {
        heading: 'Choosing a resolution for PNG pages',
        paragraphs: [
          'The resolution decides how many pixels each page gets. At 72 DPI an A4 page becomes about 595 × 842 pixels, which is enough to view on a phone or paste into a chat. At 150 DPI the same page is about 1240 × 1754 pixels, a good balance for reading on a laptop or adding to a presentation. At 300 DPI it is about 2480 × 3508 pixels, the size to use when you want to print the page or zoom into small print.',
          'Because PNG is lossless, file size grows quickly with resolution. A text page at 150 DPI is often a few hundred kilobytes, while a full-colour page at 300 DPI can be several megabytes. If a page will only be viewed on screen, the standard setting is usually all you need.',
        ],
      },
      {
        heading: 'Getting clean results',
        paragraphs: [
          'Start from the original digital PDF whenever you can. A PDF made directly by a website or an office app has real text and vector shapes, so the PNG comes out sharp at any resolution. A PDF made from a photo or a scan already contains a picture, and converting it to a higher resolution will not add detail that was never there.',
          'Transparent areas are filled with white so pages look the same in every viewer. Each page becomes its own PNG, named after the PDF and the page number, which keeps a set of pages in order when you save them together as a ZIP. Everything is done in your browser, so private documents never leave your device, and you can convert another file straight away without waiting for an upload or a download link.',
        ],
      },
    ],
    table: {
      heading: 'PNG or JPG?',
      headers: ['', 'PNG', 'JPG'],
      rows: [
        ['Quality', 'Lossless, every pixel kept', 'Small loss, softer edges'],
        ['File size', 'Larger', 'Much smaller'],
        ['Best for', 'Text, diagrams, slides, editing', 'Photos and upload limits'],
        ['Under a KB limit', 'Fits by reducing pixels', 'Fits by lowering quality first'],
      ],
    },
    steps: [
      'Choose your PDF.',
      'Keep All pages, or choose pages such as 1-3.',
      'Pick a resolution and press Convert.',
      'Download each PNG, or all pages together as a ZIP.',
    ],
    tips: {
      heading: 'Tips for sharp PNG images',
      items: [
        'Use 150 DPI for screens and 300 DPI only when you need to print or zoom in.',
        'Convert just the pages you need to keep the download small.',
        'For a strict KB limit, JPG usually keeps text more readable than PNG.',
        'Zoom into the preview before you download to check small text.',
      ],
    },
    faq: [
      { q: 'How do I convert a PDF to PNG?', a: 'Add the PDF, keep PNG selected under Format, choose a resolution and press Convert. Each page is saved as its own PNG.' },
      { q: 'Is PNG better quality than JPG?', a: 'Yes. PNG is lossless, so text and lines stay perfectly sharp. The trade-off is a larger file.' },
      { q: 'Can I convert only one page?', a: 'Yes. Choose “Choose pages” and type the page number, or a range like 2-4.' },
      { q: 'Can I keep each PNG under a KB limit?', a: 'Yes, pick a maximum size. Because PNG is lossless, KbSnap fits it by reducing the pixel size, so for tight limits JPG usually keeps text more readable.' },
      { q: 'Does it work with password-protected PDFs?', a: 'No. Remove the password in your PDF viewer first, then add the file again.' },
      { q: 'Is my PDF uploaded?', a: 'No. Pages are rendered and saved as PNG in your browser, on your device.' },
    ],
    related: [
      { href: '/tools/pdf-to-jpg', label: 'PDF to JPG', description: 'Smaller images, with optional KB limits.' },
      { href: '/tools/split-pdf', label: 'Split PDF', description: 'Keep the pages as a PDF instead.' },
      { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Turn images back into a PDF.' },
      { href: '/tools/image-compressor', label: 'Image Compressor', description: 'Shrink images you already have.' },
    ],
    updated: '2026-10-04',
  },
  ...CONVERTER_PAGES,
  ...NEW_TOOL_PAGES,
];

export function getLandingPage(slug: string): LandingPage | undefined {
  return LANDING_PAGES.find((page) => page.slug === slug);
}
