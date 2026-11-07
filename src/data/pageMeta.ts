import { withBrand } from '@/lib/titles';

export interface PageMeta {
  title: string;
  description: string;
}

// Title and meta description of every hand-built page. Data-driven pages keep theirs in
// landingPages.ts and guides.ts; src/lib/pageMeta.test.ts checks them all.
export const PAGE_META = {
  '/': {
    title: 'KbSnap: Resize Photos, Signatures & PDFs to Exact KB',
    description:
      'Resize photos and signatures to the exact KB and pixels, compress, merge and convert PDFs, and check a file before you upload it. Free, nothing uploaded.',
  },
  '/tools': {
    title: withBrand('Free Photo, Signature & PDF Tools for Online Forms'),
    description:
      'Resize images in KB, compress PDFs, make JPG to PDF, convert HEIC and WebP, and prepare photos and signatures for online forms. Files stay on your device.',
  },
  '/tools/resize-image-to-kb': {
    title: withBrand('Reduce Image Size in KB — Resize Photo to Any KB'),
    description:
      'Reduce a JPG, PNG or iPhone HEIC photo to 10KB, 20KB, 50KB, 100KB, 200KB or any KB, at the exact pixel size your form asks for. Free, no upload.',
  },
  '/tools/image-compressor': {
    title: withBrand('Image Compressor — Compress Photos to Any KB, Free'),
    description:
      'Compress up to 20 JPG, PNG, WebP or HEIC images at once to 20KB, 50KB, 100KB or any size, then download them as a ZIP. Nothing leaves your device.',
  },
  '/tools/photo-size-checker': {
    title: withBrand('Photo Size Checker: Will Your Photo Be Accepted?'),
    description:
      'Check a photo or signature before you upload: real JPG or renamed PNG, KB range, pixel size, sideways rotation and signature fill. Free, on your device.',
  },
  '/tools/signature-resize': {
    title: withBrand('Signature Resize Online — Clean Paper, Exact KB'),
    description:
      'Resize, crop and clean a handwritten signature for exam and government forms. Turn grey paper white and set exact pixels and KB, without uploading it.',
  },
  '/tools/jpg-to-pdf': {
    title: withBrand('JPG to PDF Under 50KB, 100KB, 300KB or 500KB'),
    description:
      'Combine JPG, PNG, HEIC or WebP photos into one PDF under 50KB, 100KB, 200KB, 300KB or 500KB. Reorder pages, pick A4 or Letter. Free, in your browser.',
  },
  '/tools/compress-pdf': {
    title: withBrand('Compress PDF to 300KB, 200KB, 100KB or 50KB'),
    description:
      'Reduce a PDF to 300KB, 200KB, 100KB, 50KB, 500KB or a custom size in your browser. Text stays selectable when possible. Your file never leaves your device.',
  },
  '/tools/merge-pdf': {
    title: withBrand('Merge PDF and JPG Online Free — Optional KB Limit'),
    description:
      'Combine PDFs and JPG, PNG or HEIC photos into one PDF in any order. PDF pages are copied unchanged, with an optional 100KB–1MB size limit. Free.',
  },
  '/tools/pdf-to-jpg': {
    title: withBrand('PDF to JPG Converter — Under 100KB or 300 DPI'),
    description:
      'Convert PDF pages to JPG or PNG under 50KB, 100KB, 200KB or 500KB, or in high quality at 150 or 300 DPI. Pick pages and download as a ZIP. No upload.',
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
  '/tools/tiff-to-jpg': {
    title: withBrand('TIFF to JPG Converter — Multi-Page TIFF, No Upload'),
    description:
      'Convert single or multi-page TIFF scans and faxes to JPG or PNG. Preview and pick pages, download them as a ZIP. Runs in your browser; nothing uploaded.',
  },
  '/tools/gif-compressor': {
    title: withBrand('GIF Compressor — Reduce Animated GIF Size Online'),
    description:
      'Shrink animated GIFs by cutting colours, size or frames while keeping the timing and loop. Compare before and after in your browser; nothing uploaded.',
  },
  '/tools/add-page-numbers': {
    title: withBrand('Add Page Numbers to PDF Online Free — No Upload'),
    description:
      'Add page numbers to a PDF: pick the corner, style (1, Page 1, 1 / 10) and start number, or skip the cover page. Runs in your browser; nothing uploaded.',
  },
  '/guides': {
    title: withBrand('Photo, Signature & Document Upload Guides'),
    description:
      'Practical guides for online application uploads: reduce photo size in KB, scan documents with your phone, compress PDFs, fix HEIC photos and avoid rejections.',
  },
  '/faq': {
    title: withBrand('Photo, Signature & PDF FAQ: Sizes, KB, Privacy'),
    description:
      'Answers about photo and signature sizes, KB limits, image privacy, JPG conversion and PDF compression for online application forms.',
  },
  '/about': {
    title: 'About KbSnap — Free, Private Photo and PDF Tools',
    description:
      'Who builds KbSnap and how it works: free, privacy-first tools that resize photos, signatures and PDFs to the size online forms ask for, in your browser.',
  },
  '/contact': {
    title: 'Contact KbSnap — Report a Problem or Get Help',
    description:
      'Contact KbSnap to report a rejected upload or a bug, suggest a tool, share feedback or get help with the photo, signature and PDF tools.',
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
