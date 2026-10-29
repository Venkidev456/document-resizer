// Original long-form help for /tools/compress-pdf (250+ words, checked in examGuides.test.ts).
export const COMPRESS_PDF_GUIDE: { heading: string; paragraphs: string[] }[] = [
  {
    heading: 'Why a PDF is too big — and what actually shrinks it',
    paragraphs: [
      'Almost all the weight in a document PDF comes from images: scanned pages, phone photos of certificates, or a signature pasted in at full camera resolution. The text itself takes very little space. That is why a one-page marksheet photographed on a modern phone can be 3–5MB, while a ten-page typed report is often under 200KB.',
      'KbSnap first recompresses only the images inside the PDF and leaves the text layer alone, so typed text stays sharp and selectable. If that is not enough to reach your limit, it renders each page as an image and compresses the pages instead. The result panel tells you which method was used, so you know whether the text can still be selected or searched.',
    ],
  },
  {
    heading: 'Picking a target size for an application portal',
    paragraphs: [
      'Read the upload rules in the notification and choose the limit it states, not a smaller number. A certificate squeezed far below the limit can become hard to read, and the verifying officer still has to read it. For a single-page certificate or marksheet, 100KB or 200KB usually keeps the text clear. For a document with several pages, give each page roughly 30–60KB; if the total limit is too tight, upload only the pages the form asks for.',
      'If the result says the target was not reached, try the next size up, or remove blank and duplicate pages before compressing. Password-protected PDFs have to be unlocked in your PDF viewer first.',
    ],
  },
  {
    heading: 'Better scans make smaller files',
    paragraphs: [
      'Scan or photograph documents in good light on a dark, plain surface, crop away the table around the paper, and avoid shadows from your hand or phone. A clean page with a white background compresses far better than a grey, shadowed one, so you can reach a lower KB limit without losing readability. Files are processed in your browser and are not uploaded to KbSnap.',
    ],
  },
];

// Short answer box at the top of /tools/compress-pdf: which limit to pick and what usually fits.
export const COMPRESS_PDF_QUICK_ANSWER: { limit: string; fits: string; href?: string }[] = [
  { limit: 'Up to 100KB', fits: '1–2 scanned pages, e.g. a single certificate or a marksheet front and back', href: '/tools/compress-pdf?size=100' },
  { limit: 'Up to 200KB', fits: '3–5 scanned pages, e.g. a degree with marksheets or a multi-page letter', href: '/tools/compress-pdf?size=200' },
  { limit: 'Any other limit', fits: 'Pick 50KB, 300KB or 500KB in the tool, or type a custom size' },
];

// Readable pages per limit, assuming ~40KB+ per scanned page is comfortable and 20–35KB is tight.
export const COMPRESS_PDF_PAGE_BUDGET: { kb: number; comfortable: string; tight: string }[] = [
  { kb: 50, comfortable: '1 cleanly scanned page', tight: '2 pages of large, high-contrast print' },
  { kb: 100, comfortable: '1–2 pages', tight: '3–4 pages' },
  { kb: 200, comfortable: 'Up to 5 pages', tight: '6–10 pages' },
  { kb: 300, comfortable: 'Up to 8 pages', tight: '9–15 pages' },
  { kb: 500, comfortable: 'Up to 15 pages', tight: '16–25 pages' },
];

export const COMPRESS_PDF_TOO_BIG =
  'Won’t go small enough? Remove pages the form does not ask for, rescan the heaviest page in greyscale and cropped to the paper edge, or check whether the form allows a larger limit. Always use the limit printed in your form’s instructions.';

// FAQ shown (and marked up as FAQPage) on /tools/compress-pdf.
export const COMPRESS_PDF_FAQ: { question: string; answer: string }[] = [
  {
    question: 'Is this PDF compressor free?',
    answer: 'Yes. Compression runs entirely in your browser and is free to use with no signup.',
  },
  {
    question: 'Are my files uploaded to a server?',
    answer: 'No. Your PDF is read, compressed, and rebuilt locally in your browser. It is never sent to KbSnap or any other server.',
  },
  {
    question: 'Can I compress a PDF to exactly 100KB?',
    answer: 'KbSnap targets your chosen size on a best-effort basis. Very text-heavy or high-page-count PDFs may not reach an exact target — the actual size is always shown before download.',
  },
  {
    question: 'Does PDF compression reduce quality?',
    answer: 'KbSnap first compresses only the images inside your PDF, so text stays sharp and selectable. If the target is still too small, pages are converted into compressed images; text then looks the same but can no longer be selected.',
  },
  {
    question: 'How many pages fit in a 100KB or 200KB PDF?',
    answer: 'Divide the limit by the number of pages. About 40KB or more per scanned page keeps normal print easy to read, so 100KB suits one or two pages and 200KB suits up to about five. Below roughly 25KB per page, stamps, signatures and small print start to blur.',
  },
  {
    question: 'My PDF is already under the limit. Should I still compress it?',
    answer: 'No. If the file already fits, upload it as it is. Compressing a file that already fits only lowers its quality.',
  },
  {
    question: 'Is 100KB the same as 0.1MB?',
    answer: 'Close enough for most forms, but not exactly: some portals count 1KB as 1,024 bytes and others as 1,000. Finishing a few KB under the stated limit passes either way.',
  },
  {
    question: 'Can I compress a password-protected PDF?',
    answer: 'Not directly. Open it in your PDF viewer, enter the password, save an unlocked copy, and compress that copy here.',
  },
  {
    question: 'Does the tool work on mobile?',
    answer: 'Yes. Tap to upload works on Android and iPhone browsers without needing drag-and-drop.',
  },
];
