// Landing pages added in the "more tools" round. Kept apart from landingPages.ts so each tool's copy stays easy to review.
import type { LandingFaq, LandingLink, LandingPage } from './landingPages';

const PRIVACY_FAQ: LandingFaq = {
  q: 'Are my images uploaded?',
  a: 'No. Images are processed by your browser on your device and never sent to KbSnap or anyone else.',
};

const converterLinks = (exclude: string): LandingLink[] =>
  [
    { href: '/tools/webp-to-png', label: 'WebP to PNG', description: 'Lossless PNG that keeps transparent areas.' },
    { href: '/tools/jpg-to-webp', label: 'JPG to WebP', description: 'Smaller images for websites and apps.' },
    { href: '/tools/webp-to-jpg', label: 'WebP to JPG', description: 'Make downloaded WebP images upload-friendly.' },
    { href: '/tools/png-to-jpg', label: 'PNG to JPG', description: 'Smaller files from screenshots and scans.' },
    { href: '/tools/heic-to-jpg', label: 'HEIC to JPG', description: 'Convert iPhone photos to JPG.' },
    { href: '/tools/image-compressor', label: 'Image Compressor', description: 'Compress any image to a KB limit.' },
  ].filter((link) => link.href !== `/tools/${exclude}`);

export const NEW_TOOL_PAGES: LandingPage[] = [
  {
    slug: 'resize-image',
    breadcrumb: 'Resize Image',
    title: 'Resize Image to Any Size — Pixels, cm, mm, Inches | KbSnap',
    description:
      'Change an image’s size in pixels, cm, mm, inches or percent, set print DPI and resize up to 20 photos at once without stretching. Nothing is uploaded.',
    keywords: [
      'resize image',
      'resize image online',
      'resize image in cm',
      'resize image in pixels',
      'change image size',
      'resize photo to inches',
      'image resizer',
    ],
    h1: 'Resize Image to Any Size in Pixels, cm, mm or Inches',
    intro:
      'Set the exact size your form, print shop or app asks for — in pixels, centimetres, millimetres, inches or as a percentage — and resize up to 20 photos in one go. Pictures are cropped or padded instead of stretched, and the DPI is saved in the file.',
    tool: { kind: 'resize-image' },
    toolNote: 'Need a KB limit as well as a size? Use Resize Image to KB, which sets exact pixels and a file-size target together.',
    why: {
      heading: 'Pixels, centimetres and DPI: how they connect',
      paragraphs: [
        'A screen or an upload form only counts pixels. Centimetres and inches matter only when the picture is printed, and the link between them is the resolution, measured in DPI (dots per inch). A 3.5 × 4.5 cm passport photo needs 413 × 531 pixels at 300 DPI, but only 207 × 266 pixels at 150 DPI.',
        'KbSnap does that sum for you. Pick cm, mm or inches, choose a DPI, and the tool shows the exact pixel size it will produce before you press Resize. The DPI is also written into the JPG or PNG file, so print shops and editors read the right physical size.',
      ],
    },
    guide: [
      {
        heading: 'Choosing between crop, border and stretch',
        paragraphs: [
          'When the new size has a different shape from your photo, something has to give. Crop to fit fills the whole size and trims the edges evenly, which is best for portraits where the face stays in the middle. Add border keeps the entire picture and fills the gap with the colour you choose, which suits documents and logos where nothing may be cut off. Stretch squeezes the picture to fill the size and can make faces look wider or thinner, so use it only for graphics where distortion does not matter.',
        ],
      },
      {
        heading: 'Making a photo smaller without losing sharpness',
        paragraphs: [
          'Shrinking an image in one big jump can leave jagged edges. KbSnap reduces large pictures in steps of one half and finishes with a smooth final pass, which keeps text and edges clean. Making a photo larger cannot add detail that was never captured, so enlargements look softer. If you need a bigger print, start from the original camera file rather than a copy that was already shrunk.',
        ],
      },
      {
        heading: 'Resizing many photos at once',
        paragraphs: [
          'Add up to 20 images, set the size once and press Resize. With Keep proportions switched on, every photo gets the width you typed and its own matching height, which is right for a batch of different-shaped pictures. Switch it off to give every photo exactly the same width and height. Download the results one by one or as a single ZIP. Everything is processed on your device, so private pictures are never uploaded.',
        ],
      },
      {
        heading: 'When you also need a file size limit',
        paragraphs: [
          'Dimensions and file size are separate limits. A form can ask for 200 × 230 pixels and also a maximum of 50KB. This tool sets the dimensions. For a KB limit, open Resize Image to KB, which lets you crop to the exact pixels and reach a size target at the same time.',
        ],
      },
    ],
    table: {
      heading: 'Common print sizes in pixels',
      headers: ['Size', 'At 150 DPI', 'At 300 DPI'],
      rows: [
        ['Passport photo 3.5 × 4.5 cm', '207 × 266', '413 × 531'],
        ['Stamp size 2 × 2.5 cm', '118 × 148', '236 × 295'],
        ['US visa photo 2 × 2 in', '300 × 300', '600 × 600'],
        ['A4 page 21 × 29.7 cm', '1240 × 1754', '2480 × 3508'],
      ],
      caption: 'Pixel sizes are rounded to the nearest whole pixel.',
    },
    steps: [
      'Choose one or more images (JPG, PNG, WebP or iPhone HEIC).',
      'Pick a unit — pixels, cm, mm, inches or % — and type the width and height.',
      'Leave Keep proportions on, or switch it off and choose crop, border or stretch.',
      'Press Resize, then download each image or all of them as a ZIP.',
    ],
    tips: {
      heading: 'Tips for accurate sizes',
      items: [
        'For web forms and apps, type pixels. DPI makes no difference on screen.',
        'For prints, choose 300 DPI. 150 DPI is enough for large posters viewed from a distance.',
        'Check the Output line under the size boxes before you resize; it shows the exact pixels you will get.',
        'Use Crop to fit for portraits and Add border for documents, so nothing important is lost or distorted.',
      ],
    },
    faq: [
      { q: 'How do I resize an image to a size in cm?', a: 'Choose cm as the unit, type the width and height, and pick a DPI. KbSnap converts the size to pixels at that DPI and shows the result before you resize.' },
      { q: 'What DPI should I choose?', a: 'For screens and online forms DPI does not matter, only pixels do. For photo prints use 300 DPI. The chosen value is saved in the JPG or PNG file.' },
      { q: 'Will resizing stretch my photo?', a: 'Not unless you pick Stretch. With Keep proportions on, height follows width. With it off, Crop to fit trims the edges and Add border fills the gap.' },
      { q: 'Can I make a small photo bigger?', a: 'You can, but no tool can add detail that was never captured, so the enlarged picture looks softer. Use the original file when you can.' },
      { q: 'How is this different from Resize Image to KB?', a: 'This tool changes dimensions. Resize Image to KB changes dimensions and also reduces the file to a KB limit, which is what many exam and job forms ask for.' },
      { q: 'Can I resize several images at once?', a: 'Yes, up to 20 images, each up to 20MB, downloaded individually or as a ZIP.' },
      { q: 'Does it work with iPhone HEIC photos?', a: 'Yes. HEIC photos are converted when you add them, and the result is saved as JPG unless you choose another format.' },
      PRIVACY_FAQ,
    ],
    related: [
      { href: '/tools/resize-image-to-kb', label: 'Resize Image to KB', description: 'Exact pixels and a file-size limit together.' },
      { href: '/tools/image-compressor', label: 'Image Compressor', description: 'Compress up to 20 images to a KB limit.' },
      { href: '/tools/passport-size-photo-maker', label: 'Passport Size Photo Maker', description: '35×45mm photos and printable A4 sheets.' },
      { href: '/tools/photo-size-checker', label: 'Photo Size Checker', description: 'Check a photo before you upload it.' },
    ],
    updated: '2026-10-09',
  },
  {
    slug: 'webp-to-png',
    breadcrumb: 'WebP to PNG',
    title: 'WebP to PNG Converter — Keeps Transparency, Batch | KbSnap',
    description:
      'Convert WebP images to lossless PNG, keeping transparent areas. Up to 20 files at once, ZIP download, works on iPhone, Android and PC. Nothing is uploaded.',
    keywords: ['webp to png', 'webp to png converter', 'convert webp to png', 'webp to png transparent', 'webp image to png'],
    h1: 'WebP to PNG Converter',
    intro:
      'Images saved from websites are often WebP, which many editors, printers and upload forms cannot open. Convert them to PNG in a few seconds, with transparent areas kept exactly as they were.',
    tool: { kind: 'image-convert', output: 'png', inputLabel: 'WebP' },
    toolNote: 'PNG files are larger than WebP. If a form has a KB limit, JPG is usually the better choice.',
    why: {
      heading: 'Why convert WebP to PNG?',
      paragraphs: [
        'WebP is designed to make web images small, but it is not understood everywhere. Older versions of office programs, some design tools, print services and many application portals still expect PNG or JPG.',
        'PNG is lossless and supports transparency, so a logo or sticker with a see-through background stays see-through. KbSnap decodes the WebP on your device and saves a PNG without adding any further quality loss.',
      ],
    },
    guide: [
      {
        heading: 'What happens to transparency and quality',
        paragraphs: [
          'If your WebP has a transparent background, the PNG keeps it; nothing is filled with white. That makes PNG the right target for logos, icons and cut-out photos that you will place on top of other pictures.',
          'Converting does not restore detail that a lossy WebP already threw away, so the PNG will look the same as the WebP, not better. What you gain is a format that opens everywhere and can be edited and saved again without any new loss. Expect the file to be several times larger than the WebP, because PNG stores every pixel.',
        ],
      },
      {
        heading: 'Getting the size you need',
        paragraphs: [
          'Pictures saved from websites are often small. Check the pixel size in the result list before you use one in a form or print. If the PNG is bigger than you want, choose a smaller Maximum width/height, or switch to the WebP to JPG converter when a portal needs a small file.',
          'Animated WebP files are saved as a single still image, taken from the first frame. To work with each frame, use a dedicated animation tool.',
        ],
      },
      {
        heading: 'When PNG is the wrong choice',
        paragraphs: [
          'PNG suits graphics with flat colours, sharp text and transparency. For ordinary photographs it is a poor fit, because every pixel is stored exactly and the files grow very large. A photo that is 200KB as WebP can easily become several megabytes as PNG.',
          'If you only need a picture that every program and upload form will open, JPG is usually the better target and produces a much smaller file. Choose PNG when you will keep editing the image, need the transparent background, or a service specifically asks for PNG.',
        ],
      },
    ],
    steps: [
      'Choose one or more WebP images.',
      'Optionally pick a Maximum width/height to shrink large pictures.',
      'Press Convert to PNG.',
      'Download each PNG or all of them as a ZIP.',
    ],
    tips: {
      heading: 'Tips for WebP to PNG',
      items: [
        'Keep PNG for logos, icons and pictures with transparent backgrounds.',
        'Use JPG instead for photos you only need to upload, because the files are far smaller.',
        'Check the pixel size shown for each file before using it in a design or form.',
        'Animated WebP files become a single still image.',
      ],
    },
    faq: [
      { q: 'How do I convert WebP to PNG?', a: 'Choose the WebP files here, press Convert to PNG and download the results one by one or as a ZIP.' },
      { q: 'Does the PNG keep the transparent background?', a: 'Yes. Transparent areas in the WebP stay transparent in the PNG.' },
      { q: 'Why is the PNG so much bigger than the WebP?', a: 'PNG is lossless and stores every pixel, while WebP is usually compressed. A larger file is normal.' },
      { q: 'Will converting improve the quality?', a: 'No. It keeps the current quality and stops any further loss, but it cannot bring back detail that was already removed.' },
      { q: 'Can I convert animated WebP?', a: 'Only the first frame is saved, as a still image.' },
      { q: 'How many files can I convert at once?', a: 'Up to 20 images, 20MB each, with a ZIP download for the whole batch.' },
      PRIVACY_FAQ,
    ],
    related: converterLinks('webp-to-png'),
    updated: '2026-10-09',
  },
  {
    slug: 'jpg-to-webp',
    breadcrumb: 'JPG to WebP',
    title: 'JPG to WebP Converter — Smaller Images, Batch | KbSnap',
    description:
      'Convert JPG and PNG images to WebP with a quality slider or a KB limit. Often noticeably smaller at similar quality. Up to 20 files, ZIP download, no upload.',
    keywords: ['jpg to webp', 'jpg to webp converter', 'convert jpg to webp', 'png to webp', 'image to webp', 'jpeg to webp'],
    h1: 'JPG to WebP Converter',
    intro:
      'WebP keeps pictures sharp at a smaller size, which makes websites and apps load faster. Convert JPG and PNG images in your browser, choose the quality or a maximum size, and download them together as a ZIP.',
    tool: { kind: 'image-convert', output: 'webp', inputLabel: 'JPG' },
    toolNote: 'Some application portals and older apps do not accept WebP. For those uploads, keep JPG.',
    why: {
      heading: 'Why use WebP instead of JPG?',
      paragraphs: [
        'Google’s WebP documentation reports that lossy WebP images are 25–34% smaller than comparable JPEGs at the same measured quality. On a page with many pictures, that saves real loading time, especially on mobile data.',
        'All current browsers can display WebP. The format is meant for websites, blogs, online shops and apps that you control. It is not a good choice for forms and portals that only list JPG or PNG as accepted formats.',
      ],
    },
    guide: [
      {
        heading: 'Choosing the quality setting',
        paragraphs: [
          'Quality 75–85% is a good starting point for photographs: edges stay clean and the file is much smaller than the original. Go lower only for thumbnails or background images where fine detail does not matter. If you have a page-weight budget, switch to Max file size and type a limit in KB; KbSnap finds the highest quality that fits and reduces the pixel size only when quality alone is not enough.',
          'Always compare the result with the original at full size before replacing images on a live website. Large smooth areas such as skies show compression first, and a quality that looks fine in a small preview may show banding when enlarged.',
        ],
      },
      {
        heading: 'Works in Safari and on phones too',
        paragraphs: [
          'Some browsers, including Safari, cannot save WebP from their built-in image tools. KbSnap includes its own WebP encoder, so the conversion works the same way on iPhone, Android and desktop. The first conversion in a session loads the encoder, which takes a moment; after that, further files convert faster.',
          'PNG images with transparent areas keep their transparency in WebP. JPG has no transparency, so a converted JPG simply stays opaque.',
        ],
      },
      {
        heading: 'Before you replace images on a website',
        paragraphs: [
          'Convert a copy, never your only original. Keep the source JPGs in a safe folder so you can export again later at a different size or quality. Then check the WebP file size against the original: for very small images, such as icons under a few kilobytes, WebP can occasionally come out slightly larger, and in that case the original is the better choice.',
          'If your site serves images to older browsers or email clients, offer a JPG fallback as well. Most visitors today use browsers that display WebP, but newsletters, document editors and some messaging apps still do not, so test where the picture will actually be shown.',
        ],
      },
    ],
    steps: [
      'Choose one or more JPG or PNG images.',
      'Set Quality to about 80%, or switch to Max file size and enter a limit.',
      'Press Convert to WebP.',
      'Compare the size shown for each file, then download them one by one or as a ZIP.',
    ],
    tips: {
      heading: 'Tips for WebP images',
      items: [
        'Start at 80% quality and lower it only if the file is still larger than you need.',
        'Keep your original JPGs; WebP is for the published copy.',
        'Do not use WebP for forms that list only JPG or PNG as accepted formats.',
        'Use Maximum width/height to shrink very large camera photos for the web.',
      ],
    },
    faq: [
      { q: 'How do I convert JPG to WebP?', a: 'Choose your JPG or PNG images, keep quality around 80% and press Convert to WebP. Download the results individually or as a ZIP.' },
      { q: 'Is WebP smaller than JPG?', a: 'Usually. Google reports lossy WebP files 25–34% smaller than comparable JPEGs at equal measured quality. The saving depends on the picture.' },
      { q: 'Does WebP lose quality?', a: 'Lossy WebP, like JPG, discards some detail to save space. At 75–85% quality the difference is hard to see for most photos.' },
      { q: 'Can I set a maximum file size?', a: 'Yes. Switch to Max file size and enter the limit in KB. KbSnap lowers quality, and the pixel size only if needed, to fit.' },
      { q: 'Does it work in Safari and on iPhone?', a: 'Yes. KbSnap includes its own WebP encoder, so it does not depend on what the browser can save.' },
      { q: 'Will forms and portals accept WebP?', a: 'Many do not. Check the accepted formats first and keep JPG for those uploads.' },
      PRIVACY_FAQ,
    ],
    related: converterLinks('jpg-to-webp'),
    updated: '2026-10-09',
  },
  {
    slug: 'add-watermark',
    breadcrumb: 'Add Watermark',
    title: 'Add Watermark to PDF or Photo — Text or Logo, No Upload',
    description:
      'Stamp text such as “For KYC purpose only” or a logo on PDFs and photos. Set opacity, angle and repeat to discourage reuse. Nothing is uploaded.',
    keywords: [
      'add watermark to pdf',
      'watermark pdf',
      'add watermark to photo',
      'watermark image online',
      'pdf watermark online free',
      'watermark for kyc documents',
    ],
    h1: 'Add Watermark to PDF or Photo',
    intro:
      'Mark a copy of your ID, certificate or document with the purpose it is meant for, or stamp your logo on a photo. Choose the text, colour, opacity, angle and placement, see the result instantly, and save it without uploading anything.',
    tool: { kind: 'watermark' },
    toolNote: 'Watermark only documents that are yours or that you have permission to mark.',
    why: {
      heading: 'Why watermark a copy before you send it',
      paragraphs: [
        'Banks, landlords, SIM sellers and job portals often ask for a photo or scan of an identity or address proof. Once you send it, the copy can travel further than you intended. A watermark that states the purpose, such as “Copy for XYZ Bank KYC only”, makes it obvious when the same copy is used somewhere else.',
        'The same tool works for draft documents, confidential reports and photos you publish online. Text watermarks work in any language your device can display, and a logo or stamp image works as well when you want a branded look.',
      ],
    },
    guide: [
      {
        heading: 'Watermarking a copy of an ID or certificate',
        paragraphs: [
          'Write the purpose, the receiver and, if you like, the date, for example “Copy for ABC Bank KYC, 9 Oct 2026”. Choose Repeat so the mark covers the whole page and cannot simply be cropped away, keep the opacity around 30–40% so every detail underneath stays readable, and make sure the mark does not hide the number or face the receiver needs to check.',
          'Send only what is needed. Where an official service offers a masked or limited version of a document, prefer it. A watermark is an extra layer of care, not a replacement for sharing less.',
        ],
      },
      {
        heading: 'Choosing opacity, size and angle',
        paragraphs: [
          'Opacity decides how strongly the mark shows. Low values around 15–25% suit a large centred word like DRAFT on a long document. Higher values around 40–60% suit a small corner stamp on a photo. Size controls how wide the watermark is compared with the page, and the angle tilts it; a slight diagonal of 25–35 degrees is easy to read and harder to overlook than a straight line.',
          'The preview uses the first page or photo with the same layout the saved file will have, so you can adjust until the result looks right.',
        ],
      },
      {
        heading: 'What a watermark can and cannot do',
        paragraphs: [
          'A watermark discourages reuse and shows where a copy came from. It does not stop someone with editing software from covering or removing it, so it is not a security feature. For a PDF that must stay private, share it only with people who need it. In a PDF, the original text and pictures stay exactly as they were and remain selectable, because the watermark is added on top of each page.',
        ],
      },
    ],
    table: {
      heading: 'Suggested settings',
      headers: ['Use', 'Placement', 'Opacity', 'Size'],
      rows: [
        ['ID or address-proof copy', 'Repeat', '30–40%', 'Medium'],
        ['Draft or confidential report', 'Centre', '15–25%', 'Large'],
        ['Photo you publish online', 'Corner', '40–60%', 'Small'],
        ['Certificate copy for an employer', 'Repeat', '25–35%', 'Medium'],
      ],
      caption: 'Starting points only; use the preview to judge what suits your document.',
    },
    steps: [
      'Choose a PDF or one or more photos (JPG, PNG, WebP or HEIC).',
      'Type the watermark text, or switch to Logo or stamp and choose an image.',
      'Pick Repeat, Centre or Corner, then adjust size, opacity and angle while checking the preview.',
      'Press Add watermark and download the file, or all files as a ZIP.',
    ],
    tips: {
      heading: 'Tips for clear watermarks',
      items: [
        'Name the purpose and the receiver in the text, so a reused copy is easy to spot.',
        'Keep opacity low enough that the document underneath stays easy to read.',
        'Use a dark red or grey colour on light pages and white on dark photos.',
        'Use a PNG logo with a transparent background so no white box appears around it.',
      ],
    },
    faq: [
      { q: 'How do I add a watermark to a PDF?', a: 'Choose the PDF, type your text or add a logo, pick the placement and press Add watermark. Every page is stamped and you download a new PDF.' },
      { q: 'Can I watermark photos as well?', a: 'Yes. JPG, PNG, WebP and iPhone HEIC photos are accepted. HEIC photos are saved as JPG.' },
      { q: 'Will the text in my PDF stay selectable?', a: 'Yes. The original page content is not changed. The watermark is placed on top of each page.' },
      { q: 'Can someone remove the watermark?', a: 'A person with PDF or photo editing skills may be able to cover or remove it. Treat it as a deterrent and share only what is necessary.' },
      { q: 'Does it work with Hindi or other Indian languages?', a: 'The text is drawn using the fonts on your device, so it works for languages your device can display. Check the preview to confirm the letters look right.' },
      { q: 'Can I watermark a password-protected PDF?', a: 'No. Remove the password in your PDF viewer first, save a copy and add that file.' },
      { q: 'How many files can I do at once?', a: 'Up to 20 files, with PDFs up to 50MB each. Several results download together as a ZIP.' },
      { q: 'Are my files uploaded?', a: 'No. PDFs and photos are processed in your browser on your device and never sent to KbSnap or anyone else.' },
    ],
    related: [
      { href: '/tools/merge-pdf', label: 'Merge PDF', description: 'Combine PDFs and photos into one file.' },
      { href: '/tools/compress-pdf', label: 'Compress PDF', description: 'Make the watermarked file smaller.' },
      { href: '/tools/add-page-numbers', label: 'Add Page Numbers', description: 'Number the pages of a PDF.' },
      { href: '/tools/photo-signature-joiner', label: 'Photo & Signature Joiner', description: 'Combine photo and signature into one JPG.' },
    ],
    updated: '2026-10-09',
  },
];
