// Dedicated pages for high-intent exact-match queries (e.g. "resize image to 20kb") that
// competitors rank with one URL per query. Each entry must carry genuinely distinct content.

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
      downloadName: string;
    }
  | { kind: 'pdf'; initialTargetKB: number };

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
  faq: LandingFaq[];
  related: LandingLink[];
}

const IMAGE_RELATED: LandingLink[] = [
  { href: '/tools/resize-image-to-20kb', label: 'Resize image to 20KB', description: 'For signatures and small photo slots.' },
  { href: '/tools/resize-image-to-50kb', label: 'Resize image to 50KB', description: 'The most common exam photo limit.' },
  { href: '/tools/resize-image-to-100kb', label: 'Resize image to 100KB', description: 'For certificates and larger photos.' },
  { href: '/tools/signature-resize-10kb-to-20kb', label: 'Signature resize 10KB–20KB', description: 'Hit both the minimum and maximum.' },
  { href: '/tools/resize-image-to-kb', label: 'Custom KB image resizer', description: 'Any KB limit and pixel size.' },
];

const PDF_RELATED: LandingLink[] = [
  { href: '/tools/compress-pdf-to-100kb', label: 'Compress PDF to 100KB', description: 'Strict certificate and marksheet limits.' },
  { href: '/tools/compress-pdf-to-200kb', label: 'Compress PDF to 200KB', description: 'Multi-page documents with a 200KB cap.' },
  { href: '/tools/compress-pdf', label: 'Compress PDF (custom size)', description: 'Choose any target size.' },
  { href: '/tools/jpg-to-pdf', label: 'JPG to PDF under 200KB', description: 'Turn a photo or scan into a small PDF.' },
];

const without = (links: LandingLink[], slug: string) => links.filter((l) => l.href !== `/tools/${slug}`);

export const LANDING_PAGES: LandingPage[] = [
  {
    slug: 'resize-image-to-20kb',
    breadcrumb: 'Resize Image to 20KB',
    title: 'Resize Image to 20KB Online Free — No Upload | KbSnap',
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
    title: 'Resize Image to 50KB Online Free — No Upload | KbSnap',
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
    title: 'Resize Image to 100KB Online Free — No Upload | KbSnap',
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
    title: 'Signature Resize 10KB to 20KB Online Free | KbSnap',
    description:
      'Resize your signature to between 10KB and 20KB for SSC, banking, and railway forms. Cleans the paper background, enforces the minimum and maximum. Free, no upload.',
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
    examIds: ['ssc-cgl', 'ssc-chsl', 'ssc-gd', 'ibps', 'sbi-clerk', 'rrb-ntpc'],
    steps: [
      'Sign on plain white paper with black or dark blue ink and take a clear photo or scan.',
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
      { href: '/tools/resize-image-to-20kb', label: 'Resize image to 20KB', description: 'Max-only 20KB compression.' },
    ],
  },
  {
    slug: 'compress-pdf-to-100kb',
    breadcrumb: 'Compress PDF to 100KB',
    title: 'Compress PDF to 100KB Online Free — No Upload | KbSnap',
    description:
      'Reduce a PDF to 100KB or less in your browser for exam and government forms. Page-by-page progress, size check before download. Your file never leaves your device.',
    keywords: ['compress pdf to 100kb', 'reduce pdf size to 100kb', 'pdf to 100kb', 'pdf compressor 100kb', 'compress certificate pdf'],
    h1: 'Compress PDF to 100KB Online',
    intro:
      'Upload a PDF and KbSnap compresses it toward 100KB directly in your browser, then shows the original and new size so you can check it before uploading to your form.',
    tool: { kind: 'pdf', initialTargetKB: 100 },
    toolNote: '100KB is a best-effort target. Very long or image-heavy PDFs may need fewer pages or a larger limit.',
    why: {
      heading: 'Is 100KB realistic for your PDF?',
      paragraphs: [
        '100KB limits are common for certificates, caste or category certificates, and marksheets on recruitment portals. A one- or two-page scanned document can usually be brought under 100KB with readable text.',
        'To reach small sizes, this tool converts each page into a compressed image. Text will look the same but will no longer be selectable, which is fine for most application uploads. A 10-page scan at 100KB, however, leaves only about 10KB per page — the text may become hard to read.',
      ],
    },
    table: {
      heading: 'What to expect at 100KB',
      headers: ['PDF type', 'Pages', 'Likely result'],
      rows: [
        ['Scanned certificate', '1', 'Clear and readable'],
        ['Marksheet or ID (front and back)', '2', 'Readable in most cases'],
        ['Multi-page scanned document', '5+', 'May need a 200KB+ limit'],
      ],
    },
    steps: [
      'Tap to choose your PDF (up to 50MB).',
      'Keep 100KB selected, or pick 200KB, 300KB, or a custom size.',
      'Press Compress and wait for page-by-page processing to finish.',
      'Check the new size and download the compressed PDF.',
    ],
    tips: {
      heading: 'Getting a smaller, readable PDF',
      items: [
        'Upload only the pages the form asks for — extra pages cost size.',
        'Scan documents flat and in good light before making the PDF.',
        'Password-protected PDFs must be unlocked in your PDF viewer first.',
        'If the result is too blurry, try 150KB or 200KB if the form allows it.',
      ],
    },
    faq: [
      { q: 'How do I compress a PDF to 100KB?', a: 'Upload the PDF, keep the 100KB target, press Compress, and download once the size check shows it is at or under 100KB.' },
      { q: 'Will the PDF be exactly 100KB?', a: 'The tool aims for the best quality at or below 100KB. The exact size depends on the number of pages and content, and is always shown before download.' },
      { q: 'Why is my text no longer selectable?', a: 'Pages are converted into images to reach small sizes. The text is still visible but cannot be copied. Most application portals only need it to be readable.' },
      { q: 'Can I compress a password-protected PDF?', a: 'No. Remove the password in your PDF viewer first, then upload the unlocked file.' },
      { q: 'Is my PDF uploaded to a server?', a: 'No. The PDF is read and rebuilt entirely in your browser.' },
      { q: 'Does it work on mobile?', a: 'Yes, in current Chrome, Edge, Firefox, and Safari on Android and iPhone.' },
    ],
    related: without(PDF_RELATED, 'compress-pdf-to-100kb'),
  },
  {
    slug: 'compress-pdf-to-200kb',
    breadcrumb: 'Compress PDF to 200KB',
    title: 'Compress PDF to 200KB Online Free — No Upload | KbSnap',
    description:
      'Reduce a PDF to 200KB or less for online applications. Works well for multi-page certificates and scans. Browser-based, private, and free.',
    keywords: ['compress pdf to 200kb', 'reduce pdf size to 200kb', 'pdf to 200kb', 'pdf under 200kb', 'compress pdf for online application'],
    h1: 'Compress PDF to 200KB Online',
    intro:
      'Bring a multi-page PDF under 200KB for your online application. Processing happens on your device and the new size is shown before download.',
    tool: { kind: 'pdf', initialTargetKB: 200 },
    toolNote: '200KB is a best-effort target — the result is shown before you download.',
    why: {
      heading: 'When 200KB is the limit',
      paragraphs: [
        'Portals often allow 200KB for documents that usually run to several pages, such as educational certificates, experience letters, or combined ID proofs. That gives more room per page than a 100KB limit.',
        'As a rough guide, a 200KB target gives around 40KB per page for a five-page scan, which is usually enough for readable text. Pages are converted into compressed images, so text is not selectable in the result.',
      ],
    },
    table: {
      heading: 'Approximate size per page at 200KB',
      headers: ['Pages', 'Approx. KB per page', 'Readability'],
      rows: [
        ['1–2', '100–200KB', 'Excellent'],
        ['3–5', '40–65KB', 'Good'],
        ['6–10', '20–33KB', 'Fair — check small text'],
      ],
    },
    steps: [
      'Choose your PDF file.',
      'Keep 200KB selected, or choose another target.',
      'Press Compress and follow the page-by-page progress.',
      'Check the result size and download.',
    ],
    tips: {
      heading: 'Tips for multi-page PDFs',
      items: [
        'Remove blank or duplicate pages before compressing.',
        'Scan at a normal resolution — extremely high-resolution scans take longer to process on phones.',
        'Close other apps on low-memory phones when compressing long PDFs.',
        'Check the official instructions for whether the form wants one combined PDF or separate files.',
      ],
    },
    faq: [
      { q: 'How can I reduce my PDF to under 200KB?', a: 'Upload it, keep the 200KB target, press Compress, and download when the size check confirms it is under the limit.' },
      { q: 'How many pages can fit in 200KB?', a: 'It depends on content, but scanned documents up to about five pages usually stay readable at 200KB.' },
      { q: 'Does compression change my document?', a: 'Pages are converted into compressed images. Layout and appearance stay the same, but text is no longer selectable.' },
      { q: 'What if the result is still over 200KB?', a: 'Remove unnecessary pages or try a slightly larger limit if the form allows it.' },
      { q: 'Is my PDF uploaded?', a: 'No. Everything happens in your browser.' },
      { q: 'Is it free?', a: 'Yes, with no signup and no watermark.' },
    ],
    related: without(PDF_RELATED, 'compress-pdf-to-200kb'),
  },
  {
    slug: 'ssc-photo-resizer',
    breadcrumb: 'SSC Photo & Signature Resizer',
    title: 'SSC Photo & Signature Resizer — CGL, CHSL, GD, MTS | KbSnap',
    description:
      'Resize your SSC signature and photo to the required pixels and KB for CGL, CHSL, GD, MTS, and other SSC exams. Includes live photo capture guidance. Free, no upload.',
    keywords: ['ssc photo resize', 'ssc photo resizer', 'ssc signature resize', 'ssc cgl photo resize', 'ssc chsl photo size', 'ssc gd photo resize'],
    h1: 'SSC Photo & Signature Resizer',
    intro:
      'Pick your SSC exam to get the exact photo and signature sizes, or use the signature presets below. Processing is done in your browser.',
    tool: {
      kind: 'image',
      initialTarget: { width: 140, height: 60, targetKB: 20 },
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
        'Your signature is still uploaded as an image. SSC\'s instructions warn that "miniature" signatures are a frequent reason for rejection and ask that the signature fills most of the box. Use the presets here, crop tightly, and keep the file inside the KB range.',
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
        'Remove caps and spectacles unless the notice allows them.',
        'Sign in running handwriting, not capital letters.',
        'Keep the same signature style you will use in the exam hall.',
      ],
    },
    faq: [
      { q: 'Do I need to upload a photo for SSC exams?', a: 'SSC\'s recent notices say the photo is captured live during the application. If your form still shows a photo upload field, use the photo size listed for your exam.' },
      { q: 'What is the SSC signature size in KB?', a: 'Most SSC exam pages on KbSnap list 10–20KB. Check the table above and your current notification for the exact range.' },
      { q: 'Why was my SSC signature rejected?', a: 'Common reasons are a miniature signature that does not fill the box, capital letters, a blurry image, or a file outside the KB range.' },
      { q: 'Can I resize my SSC signature on my phone?', a: 'Yes. Take a clear photo of your signature and upload it here in your mobile browser.' },
      { q: 'Is my signature uploaded to KbSnap?', a: 'No. It is processed on your device.' },
      { q: 'Which SSC exams are covered?', a: 'CGL, CHSL, GD, MTS, Stenographer, and Selection Post — open each exam page for its specific sizes.' },
    ],
    related: [
      { href: '/tools/signature-resize-10kb-to-20kb', label: 'Signature resize 10KB–20KB', description: 'Enforces the SSC-style minimum and maximum.' },
      { href: '/guides/ssc-signature-guidelines', label: 'SSC signature guidelines', description: 'What SSC checks.' },
      { href: '/guides/photo-rejection-reasons', label: 'Why exam photos get rejected', description: '10 common reasons.' },
      { href: '/exams/central', label: 'All central government exams', description: 'UPSC, RRB, and more.' },
    ],
  },
];

export function getLandingPage(slug: string): LandingPage | undefined {
  return LANDING_PAGES.find((page) => page.slug === slug);
}
