// Tool pages rendered by /tools/[slug]. Each entry must carry genuinely distinct content;
// size variants of a tool belong on the parent page as a ?size= preset, not as a new page.
import { NEW_TOOL_PAGES } from './newToolPages';
import { HEIC_TO_JPG_PRESETS, type SizePresetConfig } from '@/lib/sizePreset';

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
      preserveOriginalDimensions?: boolean;
      enableSignatureCleanup?: boolean;
      nameDateOverlay?: boolean;
      downloadName: string;
    }
  | { kind: 'photo-signature-joiner' }
  | { kind: 'passport-photo' }
  | { kind: 'pdf-to-jpg'; initialMaxKB: number | null; format?: 'jpeg' | 'png' }
  | { kind: 'image-convert'; output: 'jpeg' | 'png' | 'webp'; inputLabel: string; initialMaxKB?: number; urlPreset?: SizePresetConfig }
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
  };
  steps: string[];
  tips: { heading: string; items: string[] };
  /** What to try when the tool cannot reach the target, each linking to the tool or guide that helps. */
  fixes?: { heading: string; items: LandingLink[] };
  faq: LandingFaq[];
  related: LandingLink[];
  /** Date this page's content was last edited (YYYY-MM-DD), used as the sitemap lastmod. */
  updated?: string;
}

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
    updated: '2026-11-05',
    description:
      'Convert iPhone HEIC photos to JPG in your browser — up to 20 at once, with correct rotation. Download one by one or as a ZIP. Free, private, nothing uploaded.',
    keywords: ['heic to jpg', 'heic to jpg converter', 'convert heic to jpg', 'iphone photo to jpg', 'heif to jpg'],
    h1: 'HEIC to JPG Converter',
    intro:
      'iPhones save photos as HEIC, which most government portals and Windows apps can’t open. Add your HEIC photos and get standard JPGs that upload anywhere.',
    tool: { kind: 'image-convert', output: 'jpeg', inputLabel: 'HEIC', urlPreset: HEIC_TO_JPG_PRESETS },
    toolNote: 'Conversion runs on your device, so large batches may take a few seconds per photo on older phones.',
    why: {
      heading: 'Why HEIC photos get rejected',
      paragraphs: [
        'HEIC (High Efficiency Image Container) keeps iPhone photos small, but exam, bank and government upload forms usually accept only JPG or JPEG. Uploading a HEIC file often fails or shows “invalid format”.',
        'KbSnap decodes HEIC in the browser, applies the photo’s rotation, and saves a JPG at the quality you choose. You can also cap the size in KB when a form has a limit.',
      ],
    },
    guide: [
      {
        heading: 'How the conversion happens on your phone',
        paragraphs: [
          'Safari 17 and later can read HEIC directly, so on a recent iPhone or Mac the photo is decoded by the browser itself. Other browsers, such as Chrome on Windows or Android, cannot, so KbSnap loads a HEIC decoder into the page and decodes the photo there. That path is slower and needs more memory, which is why a big batch can take a few seconds per photo on an older phone. Either way, the decoded picture is turned upright and saved as a JPG at 90% quality unless you choose otherwise.',
          'The JPG is written from the picture alone, so hidden details stored in the HEIC file, including the GPS location and the camera model, are not copied into it. That is usually what you want before sharing a photo, but keep the original if you rely on the date taken in your gallery app.',
        ],
      },
      {
        heading: 'When you will need a JPG instead of HEIC',
        paragraphs: [
          'The most common case is an upload form that lists “JPG/JPEG only”: picking a HEIC photo either fails or shows an invalid-format error. The same happens with many bank, insurance and college portals, photo-printing kiosks, and Windows PCs that do not have Microsoft’s HEIF image extension installed.',
          'Converting is also the quickest fix when you send iPhone photos to someone on an older Android phone or attach them to an email that will be opened on a work computer. JPG opens everywhere, at the cost of a somewhat larger file than the HEIC original.',
        ],
      },
      {
        heading: 'Keeping the file size under control',
        paragraphs: [
          'A standard 12-megapixel iPhone photo is 4032 × 3024 pixels, far more than any form or chat needs. The Maximum width/height setting scales the longer side down before saving, and because the JPG size depends mostly on the number of pixels, this is the most effective way to get a small file without making the photo look blocky. The table shows what each option does to that photo.',
          'If a form also asks for an exact size in pixels, such as 200 × 230, convert here first and then crop the JPG with Resize Image in KB. Cropping and compressing in one step there gives a sharper result than squeezing a full-size photo down to a few kilobytes here.',
        ],
      },
    ],
    table: {
      heading: 'What Maximum width/height does to a 12MP iPhone photo',
      headers: ['Setting', 'JPG size in pixels', 'Pixels', 'Share of the original'],
      rows: [
        ['Keep original', '4032 × 3024', '12.2 million', '100%'],
        ['2000px', '2000 × 1500', '3.0 million', '24.6%'],
        ['1600px', '1600 × 1200', '1.9 million', '15.7%'],
        ['1200px', '1200 × 900', '1.1 million', '8.9%'],
        ['800px', '800 × 600', '0.5 million', '3.9%'],
      ],
      caption: 'Portrait photos scale the same way with width and height swapped. The aspect ratio is always kept, so nothing is stretched or cropped.',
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
      { q: 'Can I convert HEIC to JPG under 50KB?', a: 'Yes. Switch to Max file size and pick 50KB. If the form also lists exact pixels, convert first and then use Resize Image in KB to crop.' },
      { q: 'Will the photo be rotated correctly?', a: 'Yes. The orientation stored in the photo is applied before saving the JPG.' },
      { q: 'How many photos can I convert at once?', a: 'Up to 20 photos, 20MB each.' },
      PRIVACY_FAQ,
    ],
    related: without(CONVERTER_RELATED, 'heic-to-jpg'),
  },
  {
    slug: 'png-to-jpg',
    breadcrumb: 'PNG to JPG',
    title: 'PNG to JPG Online Free — Batch, No Upload | KbSnap',
    updated: '2026-11-05',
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
    guide: [
      {
        heading: 'Why PNG photos and scans are so large',
        paragraphs: [
          'A picture on screen is a grid of pixels, and each pixel needs three bytes for its red, green and blue values. PNG packs that grid without throwing anything away. This works brilliantly for flat colours, like an app screenshot with large white areas, but poorly for photographs and scanned paper, where camera noise and paper texture make almost every pixel slightly different from its neighbours. The table shows how much raw data common pictures hold before any compression.',
          'JPG takes a different approach: it discards fine colour detail that the eye barely notices and stores the rest very compactly. That is why a photo saved as JPG at 90% quality is usually a fraction of the size of the same photo as PNG, with no difference you can see.',
        ],
      },
      {
        heading: 'Situations where converting helps',
        paragraphs: [
          'Use it when an upload form accepts only JPG or JPEG but your scanner app or photo editor exported a PNG, or when a screenshot of a payment receipt, admit card or booking confirmation has to fit under a KB limit. It is also handy before emailing a batch of screenshots, since smaller attachments send faster and are less likely to bounce.',
          'Each conversion re-draws the picture on a white background and saves it fresh, so text-only information hidden inside the PNG, such as the name of the software that created it, is not carried over.',
        ],
      },
      {
        heading: 'What to watch out for',
        paragraphs: [
          'Small text and thin lines are where JPG compression shows first, as faint smudges around the edges of letters. For screenshots with small text keep the quality between 85% and 95%, and compare the preview before downloading. For logos, icons and line drawings, PNG often stays sharper and can even be smaller, so converting is not always a win.',
          'JPG has no transparency, so a logo on a see-through background becomes a logo on white. Converting is also one-way: every time a JPG is edited and saved again it loses a little more detail, so keep the PNG original if you may need to edit the picture later.',
        ],
      },
    ],
    table: {
      heading: 'How much data a picture holds before compression',
      headers: ['Picture', 'Pixels', 'Raw pixel data'],
      rows: [
        ['Phone screenshot, 1080 × 2400', '2.6 million', '7.4MB'],
        ['Laptop screenshot, 1920 × 1080', '2.1 million', '5.9MB'],
        ['A4 page scanned at 300 DPI, 2480 × 3508', '8.7 million', '24.9MB'],
        ['Passport-style photo, 600 × 800', '0.48 million', '1.4MB'],
      ],
      caption: 'Raw pixel data is width × height × 3 bytes. PNG shrinks it without loss, which helps most on flat colours; JPG gets far below it on photos and scans by discarding detail the eye does not notice.',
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
    updated: '2026-11-05',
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
    guide: [
      {
        heading: 'What happens to your JPG during conversion',
        paragraphs: [
          'Your browser decodes the JPG into pixels and KbSnap writes those pixels into a PNG, which stores every one of them exactly. That includes the faint blocky patterns and colour smudges that JPG compression created when the photo was first saved. The PNG is therefore a perfect copy of the JPG as it is today, never a sharper version of it.',
          'Because nothing is thrown away, a detailed photo saved as PNG is several times larger than the JPG it came from. A 300KB phone photo becoming a file of several megabytes is normal and is not a fault in the conversion.',
        ],
      },
      {
        heading: 'Good reasons to convert',
        paragraphs: [
          'The best reason is further editing. Each time a JPG is opened, changed and saved again, it loses a little more detail. If you are going to annotate a screenshot, add arrows to a diagram or retouch a picture in several sessions, convert it to PNG once and work on that copy; you can export a final JPG at the end.',
          'Other cases are simpler: an app or upload form that explicitly asks for PNG, a design tool that layers images and handles PNG better, or a slideshow template where you want every image in the same format.',
          'For ordinary uploads to a form with a KB limit, stay with JPG. It is accepted almost everywhere and is far smaller.',
        ],
      },
      {
        heading: 'Keeping the PNG to a sensible size',
        paragraphs: [
          'The only reliable way to make a PNG of a photo smaller is to store fewer pixels, because PNG cannot trade quality for size. The Maximum width/height option scales the longer side down before saving. The table shows the effect on a typical 3000 × 4000 phone photo; for most screens and documents, 1600 or 1200 pixels on the long side is plenty.',
          'Converting never adds a transparent background. If the JPG has a white background, the PNG has the same white background; cutting out the subject needs a separate background-removal tool.',
        ],
      },
    ],
    table: {
      heading: 'How Maximum width/height shrinks a 3000 × 4000 phone photo',
      headers: ['Setting', 'PNG size in pixels', 'Pixels', 'Raw pixel data'],
      rows: [
        ['Keep original', '3000 × 4000', '12.0 million', '34.3MB'],
        ['2000px', '1500 × 2000', '3.0 million', '8.6MB'],
        ['1600px', '1200 × 1600', '1.9 million', '5.5MB'],
        ['1200px', '900 × 1200', '1.1 million', '3.1MB'],
        ['800px', '600 × 800', '0.5 million', '1.4MB'],
      ],
      caption: 'Raw pixel data is width × height × 3 bytes. PNG compresses it without loss, but for a detailed photo the file can still be a large share of this figure.',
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
    updated: '2026-11-05',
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
    guide: [
      {
        heading: 'How WebP to JPG conversion works',
        paragraphs: [
          'Every modern browser can read WebP, so your browser decodes the image directly. KbSnap then paints it onto a white background and saves it as a JPG at 90% quality, or at the highest quality that fits under the KB limit you set. Nothing is uploaded, and the result contains only the picture, without any hidden text the original file carried.',
          'WebP comes in two flavours. Lossy WebP is used for photos and behaves much like JPG, so the converted file looks the same. Lossless WebP is used for graphics and screenshots, and converting it to JPG introduces a small amount of the usual JPG softening around sharp edges.',
        ],
      },
      {
        heading: 'When you will run into WebP',
        paragraphs: [
          'Right-clicking a picture on a website and choosing Save image often gives a .webp file, because sites send WebP to save bandwidth. The same picture then fails on an upload form that lists JPG or PNG only. WhatsApp stickers are WebP files too, and some older office programs, photo printers and kiosks still refuse them.',
          'Converting to JPG makes the file open everywhere. If the image has a transparent background that you want to keep, for a logo or sticker, use WebP to PNG instead, because JPG cannot store transparency.',
        ],
      },
      {
        heading: 'What to watch out for',
        paragraphs: [
          'Images saved from websites are often small, because the site resized them for the page. A WhatsApp sticker, for example, is 512 × 512 pixels, which is fine on a phone screen but prints sharply at 300 DPI only up to about 4.3 cm wide. Converting cannot add pixels, so check the size shown in the results before you use the image in a document or print.',
          'The JPG is sometimes a little larger than the WebP, because WebP compresses more efficiently. If a form has a size limit, switch to Max file size so the tool finds the best quality that fits. The table summarises what happens to each kind of WebP.',
        ],
      },
    ],
    table: {
      heading: 'What happens to each kind of WebP',
      headers: ['Your WebP', 'The JPG you get'],
      rows: [
        ['Lossy WebP photo', 'Looks the same; the file may be slightly larger'],
        ['Lossless WebP graphic or screenshot', 'Slight softening around sharp edges and small text'],
        ['WebP with a transparent background', 'Transparent areas become white'],
        ['Animated WebP', 'A single still image'],
      ],
      caption: 'Need to keep transparency? Use the WebP to PNG converter instead.',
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
    slug: 'add-name-date-on-photo',
    breadcrumb: 'Add Name & Date on Photo',
    title: 'Add Name and Date on Photo Online Free — For Forms | KbSnap',
    updated: '2026-10-29',
    description:
      'Print your name and date of photo (DD/MM/YYYY) on a passport-size photo for application forms, then resize and compress to the exact KB. Free, no upload.',
    keywords: ['add name and date on photo', 'name and date on photo', 'photo with name and date', 'date of photo on photo', 'name date on photo for form'],
    h1: 'Add Name and Date on Photo Online',
    intro:
      'Type your name and the date the photo was taken, choose where it appears, and download a photo resized to your form’s pixel size and KB limit — in one step.',
    tool: {
      kind: 'image',
      initialTarget: { width: 200, height: 230, targetKB: 50 },
      quickTargets: [20, 50, 100],
      presets: [
        { label: 'Small form photo', width: 200, height: 230, targetKB: 50 },
        { label: 'Passport shape, 3.5 × 4.5 cm', width: 413, height: 531, targetKB: 100 },
        { label: 'Square photo', width: 300, height: 300, targetKB: 50 },
      ],
      nameDateOverlay: true,
      downloadName: 'kbsnap-photo-name-date',
    },
    toolNote: 'Pick a preset or type the pixel size from your form. The name and date are printed inside that size.',
    why: {
      heading: 'Which forms need the name and date on the photo?',
      paragraphs: [
        'Some recruitment and admission forms ask for the applicant’s name and the date of photograph printed below the photo. It shows the photo is recent and belongs to you. Always follow the current instructions — rules change between years and between forms.',
        'Many application portals now capture the photo live with your webcam or phone instead of asking for a file. If your form still asks for an uploaded photo with a name and date, enter the pixel size and KB limit it gives, or start from a preset below.',
      ],
    },
    table: {
      heading: 'How the text fits at common photo sizes',
      headers: ['Photo size', 'Name + date strip', 'Tip'],
      rows: [
        ['200×230 px', '46 px (20% of the height)', 'Keep the name short; initials are fine if the form allows them'],
        ['413×531 px (3.5 × 4.5 cm)', '106 px', 'Room for a full name in large, clear letters'],
        ['300×300 px', '60 px', 'Use the strip below the photo so the face is not covered'],
      ],
      caption: 'With only a name or only a date, the strip is 12% of the height. Add text only if your form asks for it.',
    },
    steps: [
      'Upload a recent photo with a plain light background.',
      'Choose a preset or enter the width, height, and KB limit from your form.',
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
        'Adding the date to a photo older than the instructions allow.',
      ],
    },
    faq: [
      { q: 'How do I add my name and date on a photo for a form?', a: 'Upload the photo, pick a preset or enter the pixel size, type your name and date of photo, and process. KbSnap prints the text and compresses to the KB limit in one step.' },
      { q: 'What date format is used?', a: 'The date is printed as DD/MM/YYYY after “DOP:”, for example DOP: 24/09/2026, and the name in capital letters.' },
      { q: 'Should the text be on the photo or below it?', a: 'Most forms expect it below the face. The “white strip below the photo” option keeps your face fully visible; the overlay option prints over the bottom edge.' },
      { q: 'Can I add only the date or only the name?', a: 'Yes. Leave either field empty and only the other line is printed.' },
      { q: 'Does the photo still meet the pixel size?', a: 'Yes. The name and date are printed inside the width and height you choose, so the final file has exactly those dimensions.' },
      { q: 'Is my photo uploaded?', a: 'No. Everything happens in your browser.' },
    ],
    related: [
      { href: '/tools/resize-image-to-kb', label: 'Resize image in KB', description: 'Set the pixels and KB limit without adding text.' },
      { href: '/tools/passport-size-photo-maker', label: 'Passport size photo maker', description: '35×45 mm photos and printable sheets.' },
      { href: '/tools/photo-size-checker', label: 'Photo size checker', description: 'Check the finished file before you upload it.' },
      { href: '/guides/name-and-date-on-exam-photo', label: 'Name and date on photo guide', description: 'Formats and common mistakes.' },
    ],
  },
  {
    slug: 'photo-signature-joiner',
    breadcrumb: 'Photo & Signature Joiner',
    title: 'Photo & Signature Joiner — Merge Into One JPG in KB | KbSnap',
    updated: '2026-11-05',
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
    guide: [
      {
        heading: 'How the joiner lays out your image',
        paragraphs: [
          'KbSnap starts with a white canvas at the width and height you set. It leaves a small gap between the two parts, 2% of the height when stacked or 2% of the width when side by side, and gives the photo the share of the remaining space set by the Photo share slider (75% by default). The photo is cropped to fill its area exactly, taking a little more from the bottom than the top so the head is not cut off; the signature is shrunk to fit inside its area without being stretched, and centred on white.',
          'With signature cleanup on, near-white paper tones in the signature area are turned pure white and the ink is darkened slightly before the image is saved. The finished image is a JPG at the highest quality that stays under your KB limit. All of this runs in your browser.',
        ],
      },
      {
        heading: 'A worked example with real numbers',
        paragraphs: [
          'With the Photo above signature preset (350 × 450 pixels) and the default 75% share, the gap is 9 pixels, the photo fills 350 × 331 pixels and the signature gets a strip of 350 × 110 pixels underneath. A signature written across a full line of paper is wide and short, so it fits that strip well.',
          'Side by side is where the share matters. At 600 × 300 pixels and 75%, the photo area is 441 × 300 pixels, wider than it is tall, so a normal portrait photo loses a lot of its top and bottom. Lowering the share to 50% gives a 294 × 300 photo area, close to square, and a 294 × 300 area for the signature.',
        ],
      },
      {
        heading: 'What to watch out for',
        paragraphs: [
          'Only join the two images when the form has a single upload box for both. If it has separate boxes for photo and signature, upload them separately with Resize Image in KB and the Signature Resizer; a combined image in a photo-only box is a common reason for rejection.',
          'Thin pen strokes fade first when an image is squeezed into very few kilobytes. Sign with a thick black pen, crop the signature close before adding it, and if the result still looks faint, lower the pixel size a little rather than the KB limit. Always check the preview: the face should be clearly visible and the full signature readable.',
        ],
      },
    ],
    table: {
      heading: 'Choosing a layout',
      headers: ['Layout', 'Canvas', 'Photo area at 75%', 'Signature area at 75%', 'Best for'],
      rows: [
        ['Photo above signature', '350 × 450 px', '350 × 331 px', '350 × 110 px', 'Most forms with one combined upload box'],
        ['Small stacked', '200 × 300 px', '200 × 221 px', '200 × 73 px', 'Strict size limits (20–30KB)'],
        ['Photo beside signature', '600 × 300 px', '441 × 300 px', '147 × 300 px', 'Wide upload boxes; lower the photo share to about 50%'],
      ],
      caption: 'Areas are for the default 75% photo share with no border. Always use the width, height, and KB limit from your form’s instructions if it lists them.',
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
      { href: '/tools/signature-resize', label: 'Signature resizer', description: 'Separate signature upload.' },
      { href: '/tools/resize-image-to-kb', label: 'Resize image to exact KB', description: 'Separate photo upload.' },
      { href: '/tools/add-name-date-on-photo', label: 'Add name & date on photo', description: 'Print name and DOP on the photo.' },
      { href: '/tools/passport-size-photo-maker', label: 'Passport size photo maker', description: 'Print sheets for studio-style photos.' },
    ],
  },
  {
    slug: 'passport-size-photo-maker',
    breadcrumb: 'Passport Size Photo Maker',
    title: 'Passport Size Photo Maker — 35×45 mm, Stamp Size, A4 Sheet',
    updated: '2026-11-05',
    description:
      'Make a passport size photo (35×45 mm, 2×2 inch), a stamp size or custom photo, and a printable A4 or 4×6 sheet at 300 DPI, or a JPG in KB. Free, no upload.',
    keywords: ['passport size photo maker', 'passport size photo online', 'passport photo print sheet', '35x45 photo maker', 'passport photo a4 sheet', 'stamp size photo', 'passport size photo size in inch'],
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
      { q: 'What is the passport size photo size in inches?', a: '35×45 mm is about 1.38×1.77 inches, or 413×531 pixels at 300 DPI. The square 2×2 inch size used for US visas is 51×51 mm (600×600 pixels).' },
      { q: 'What is a stamp size photo?', a: 'There is no single standard: “stamp size” means a photo smaller than passport size, often 25×35 mm or 20×25 mm. Choose 25×35 mm or enter the size from your form in mm, then print a sheet.' },
      { q: 'How many passport photos fit on an A4 sheet?', a: 'Thirty 35×45 mm photos fit on A4 with margins and gaps. You can also choose fewer copies.' },
      { q: 'Can I print 4×6 inch photo sheets?', a: 'Yes. Choose “4×6 inch photo paper” — six 35×45 mm photos fit on one sheet.' },
      { q: 'Can I get a passport photo under 50KB for an online form?', a: 'Yes. Pick 50KB under “Digital photo” and press Create photo.' },
      { q: 'My selfie looks flipped. Can I fix it?', a: 'Yes. Front cameras often save a mirror image. Press Mirror under the preview to flip it back before you create the photo or print sheet.' },
      { q: 'Does it remove or change the background?', a: 'No. Take the photo against a plain white or light wall; the brightness slider can lighten it slightly.' },
      { q: 'Is my photo uploaded?', a: 'No. The photo and print sheet are created in your browser.' },
    ],
    related: [
      { href: '/tools/resize-image-to-kb', label: 'Resize image in KB', description: 'Any KB limit and pixel size.' },
      { href: '/tools/photo-signature-joiner', label: 'Photo & signature joiner', description: 'One combined upload image.' },
      { href: '/tools/add-name-date-on-photo', label: 'Add name & date on photo', description: 'Name and DOP below the photo.' },
      { href: '/tools/photo-size-checker', label: 'Photo size checker', description: 'Confirm dimensions and file size before upload.' },
    ],
  },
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
