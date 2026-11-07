// Single source of truth for the tool menus (navbar, /tools hub). Only list live routes.

export interface CatalogTool {
  href: string;
  label: string;
  description: string;
}

export interface CatalogGroup {
  id: 'image' | 'pdf';
  label: string;
  tools: CatalogTool[];
}

export const TOOL_CATALOG: CatalogGroup[] = [
  {
    id: 'image',
    label: 'Image tools',
    tools: [
      { href: '/tools/resize-image-to-kb', label: 'Resize Image in KB', description: 'Crop and resize to exact pixels and a KB limit.' },
      { href: '/tools/resize-image', label: 'Resize Image (px, cm, inch)', description: 'Set an exact size in pixels, cm, mm, inches or percent.' },
      { href: '/tools/image-compressor', label: 'Image Compressor', description: 'Compress up to 20 JPG, PNG, WebP or HEIC images at once.' },
      { href: '/tools/photo-size-checker', label: 'Photo Size Checker', description: 'Check a photo or signature before you upload it.' },
      { href: '/tools/heic-to-jpg', label: 'HEIC to JPG', description: 'Convert iPhone photos to JPG.' },
      { href: '/tools/png-to-jpg', label: 'PNG to JPG', description: 'Smaller JPGs from PNGs and screenshots.' },
      { href: '/tools/jpg-to-png', label: 'JPG to PNG', description: 'Lossless PNG copies of JPG images.' },
      { href: '/tools/webp-to-jpg', label: 'WebP to JPG', description: 'Make downloaded WebP images upload-friendly.' },
      { href: '/tools/webp-to-png', label: 'WebP to PNG', description: 'Lossless PNG that keeps transparent areas.' },
      { href: '/tools/jpg-to-webp', label: 'JPG to WebP', description: 'Smaller images for websites and apps.' },
      { href: '/tools/tiff-to-jpg', label: 'TIFF to JPG', description: 'Convert single or multi-page TIFF scans to JPG or PNG.' },
      { href: '/tools/gif-compressor', label: 'GIF Compressor', description: 'Shrink animated GIFs and keep their timing.' },
      { href: '/tools/add-name-date-on-photo', label: 'Add Name & Date on Photo', description: 'Print your name and date of photo below the photo, at the exact size.' },
      { href: '/tools/passport-size-photo-maker', label: 'Passport Size Photo Maker', description: '35×45mm photos and printable A4 / 4×6 sheets.' },
      { href: '/tools/photo-signature-joiner', label: 'Photo & Signature Joiner', description: 'Combine photo and signature into one JPG.' },
      { href: '/tools/signature-resize', label: 'Signature Resizer', description: 'Clean paper shadows and resize signatures.' },
      { href: '/tools/pan-card-photo-resize', label: 'PAN Card Photo Resize', description: 'Photo and signature for PAN applications.' },
    ],
  },
  {
    id: 'pdf',
    label: 'PDF tools',
    tools: [
      { href: '/tools/compress-pdf', label: 'Compress PDF', description: 'Reduce a PDF to 50KB–500KB or a custom size.' },
      { href: '/tools/jpg-to-pdf', label: 'JPG to PDF', description: 'Combine images into one PDF, optionally under a KB limit.' },
      { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Combine PDFs and photos into one file in any order.' },
      { href: '/tools/pdf-to-jpg', label: 'PDF to JPG', description: 'Turn PDF pages into JPG or PNG images.' },
      { href: '/tools/pdf-to-png', label: 'PDF to PNG', description: 'Lossless PNG pages for diagrams and slides.' },
      { href: '/tools/split-pdf', label: 'Split PDF', description: 'Extract pages or split a PDF into parts.' },
      { href: '/tools/organize-pdf', label: 'Organize PDF', description: 'Reorder, remove and rotate pages with previews.' },
      { href: '/tools/rotate-pdf', label: 'Rotate PDF', description: 'Turn sideways or upside-down pages and save.' },
      { href: '/tools/add-page-numbers', label: 'Add Page Numbers', description: 'Number pages in any corner, skip the cover.' },
      { href: '/tools/add-watermark', label: 'Add Watermark', description: 'Stamp text or a logo on PDFs and photos.' },
    ],
  },
];
