import { withBrand } from '@/lib/titles';

export interface PageMeta {
  title: string;
  description: string;
}

// Title and meta description of every hand-built page. Data-driven pages keep theirs in
// landingPages.ts, guides.ts and examPageContent.ts; src/lib/pageMeta.test.ts checks them all.
export const PAGE_META = {
  '/': {
    title: 'KbSnap: Exam Photo & Signature Resizer, KB & PDF Tools',
    description:
      'Resize photos and signatures to the exact KB and pixels, compress and merge PDFs, and check exam specs for SSC, NEET, IBPS and GATE. Free, nothing uploaded.',
  },
  '/tools': {
    title: withBrand('Free Photo, Signature & PDF Tools for Online Forms'),
    description:
      'Resize images in KB, compress PDFs, make JPG to PDF and prepare exam photos and signatures for SSC, NEET, IBPS and more. Your files stay on your device.',
  },
  '/tools/resize-image-to-kb': {
    title: withBrand('Reduce Image Size in KB — Resize Photo to Any KB'),
    description:
      'Reduce a JPG, PNG or iPhone HEIC photo to 10KB, 20KB, 50KB, 100KB, 200KB or any KB, at the exact pixel size your form asks for. Free, no upload.',
  },
  '/tools/image-compressor': {
    title: withBrand('Image Compressor — Compress 20 Photos to KB at Once'),
    description:
      'Compress up to 20 JPG, PNG, WebP or HEIC images at once to 20KB, 50KB, 100KB or any size, then download them as a ZIP. Nothing leaves your device.',
  },
  '/tools/photo-size-checker': {
    title: withBrand('Photo Size Checker: Will Your Exam Photo Pass?'),
    description:
      'Check a photo or signature before you upload: real JPG or renamed PNG, KB range, pixel size, sideways rotation and signature fill. Free, on your device.',
  },
  '/tools/signature-resize': {
    title: withBrand('Signature Resize Online — Clean Paper, Exact KB'),
    description:
      'Resize, crop and clean a handwritten signature for exam and government forms. Turn grey paper white and set exact pixels and KB, without uploading it.',
  },
  '/tools/jpg-to-pdf': {
    title: withBrand('JPG to PDF in KB: Make a PDF Under 50–500KB'),
    description:
      'Turn JPG, PNG, HEIC or WebP photos into one PDF, reorder pages, pick A4 or Letter, and keep the file under 50KB to 500KB. Free, runs in your browser.',
  },
  '/tools/compress-pdf': {
    title: withBrand('Compress PDF to KB — 50KB to 500KB, No Upload'),
    description:
      'Reduce a PDF to 50KB, 100KB, 200KB, 300KB, 500KB or a custom size in your browser. Text stays selectable when possible. Your file never leaves your device.',
  },
  '/tools/merge-pdf': {
    title: withBrand('Merge PDF and JPG Online Free — Optional KB Limit'),
    description:
      'Combine PDFs and JPG, PNG or HEIC photos into one PDF in any order. Lossless merge in your browser, with an optional 100KB–1MB size limit. Free.',
  },
  '/tools/pdf-to-jpg': {
    title: withBrand('PDF to JPG High Quality (up to 300 DPI) or Under KB'),
    description:
      'Convert PDF pages to JPG or PNG at 72, 150 or 300 DPI, or cap each image at a KB limit. Pick pages and download as a ZIP. Runs in your browser.',
  },
  '/tools/split-pdf': {
    title: withBrand('Split PDF Online Free — Extract Pages, No Upload'),
    description:
      'Split a PDF into separate files or extract just the pages you need: by page, by range or every N pages. Lossless, in your browser, nothing uploaded.',
  },
  '/tools/organize-pdf': {
    title: withBrand('Organize PDF Pages — Reorder, Delete & Rotate'),
    description:
      'Reorder, delete and rotate PDF pages with page previews, then save a new PDF. Lossless, works on phones, runs in your browser. Nothing is uploaded.',
  },
  '/tools/rotate-pdf': {
    title: withBrand('Rotate PDF Online Free — Turn Pages, No Upload'),
    description:
      'Rotate one page or every page of a PDF by 90° or 180° and save it permanently. Lossless, works on phones, runs in your browser — nothing uploaded.',
  },
  '/tools/add-page-numbers': {
    title: withBrand('Add Page Numbers to PDF Online Free — No Upload'),
    description:
      'Add page numbers to a PDF: pick the corner, style (1, Page 1, 1 / 10) and start number, or skip the cover page. Runs in your browser; nothing uploaded.',
  },
  '/guides': {
    title: withBrand('Exam Photo, Signature & Document Upload Guides'),
    description:
      'Practical guides for online application uploads: reduce photo size in KB, scan documents with your phone, compress PDFs, fix HEIC photos and avoid rejections.',
  },
  '/faq': {
    title: withBrand('Exam Photo & Signature FAQ: Sizes, KB, Privacy'),
    description:
      'Answers about exam photo sizes, signature rules, image privacy, JPG conversion and exact KB compression for Indian exam and job applications.',
  },
  '/about': {
    title: 'About KbSnap — Free, Private Exam Photo Resizer',
    description:
      'Who builds KbSnap and how it works: a free, privacy-first tool that resizes photos, signatures and PDFs to the size Indian exam and job portals ask for.',
  },
  '/contact': {
    title: 'Contact KbSnap — Report a Changed Exam Spec or Get Help',
    description:
      'Contact KbSnap to report a changed exam photo requirement, request a document preset, share feedback or get help with the resizer.',
  },
  '/spec-updates': {
    title: withBrand('Exam Spec Updates & Verification Log'),
    description:
      'Which KbSnap exam photo and signature presets have been checked against the official notification, when, and against which document.',
  },
  '/privacy': {
    title: withBrand('Privacy Policy'),
    description:
      'How KbSnap handles your data: files are processed in your browser and never uploaded. Details on analytics, Google AdSense advertising cookies and your choices.',
  },
  '/terms': {
    title: withBrand('Terms of Service'),
    description:
      'Terms for using KbSnap’s free in-browser photo, signature and PDF tools: acceptable use, no warranty a portal will accept your file, and how to reach us.',
  },
} satisfies Record<string, PageMeta>;

export type PageMetaPath = keyof typeof PAGE_META;
