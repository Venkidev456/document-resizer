// FAQ content shown on /faq. Every answer must match how the tools actually behave; check the code before editing.

export interface FaqItem {
  name: string;
  acceptedAnswer: { text: string };
}

export interface FaqSection {
  id: string;
  heading: string;
  items: FaqItem[];
}

const item = (name: string, text: string): FaqItem => ({ name, acceptedAnswer: { text } });

export const FAQ_SECTIONS: FaqSection[] = [
  {
    id: 'privacy',
    heading: 'Privacy and processing',
    items: [
      item(
        'Are my files uploaded to a server?',
        'No. Images are decoded and re-encoded by your browser’s canvas, PDF pages are rendered with pdf.js and PDFs are built with pdf-lib, all inside the browser tab, with heavy jobs in a background worker. Your files, file names and anything you type into a tool are never sent to KbSnap or to anyone else. The only things you send are what you choose to type into the contact form.'
      ),
      item(
        'What does KbSnap record when I use a tool?',
        'Google Analytics receives usage events such as “processing started” or “download completed” with the tool name, the file type and a rough output-size range. If a tool fails, a technical error report names the tool and the step that failed; messages that mention a file name are redacted before they are sent. File contents are never included. The privacy policy lists every service involved.'
      ),
      item(
        'Do my files stay in the browser after I leave?',
        'No. Processed files exist only in the page’s memory until you download them, press Start over or close the tab. KbSnap does not save them to your browser storage.'
      ),
    ],
  },
  {
    id: 'formats',
    heading: 'Formats, sizes and limits',
    items: [
      item(
        'Which file formats are supported?',
        'Image tools accept JPG, PNG, WebP and iPhone HEIC/HEIF photos. PDF tools accept PDF files. KbSnap checks the first bytes of each file rather than trusting its name, so a PNG renamed to .jpg is still recognised. GIF, TIFF, BMP and Word files are not supported; save them as JPG, PNG or PDF first.'
      ),
      item(
        'What are the file size and page limits?',
        'Images can be up to 20MB each, and the Image Compressor takes up to 20 images at once. PDF tools take one PDF of up to 50MB (Merge PDF takes several), and PDF to JPG or PNG converts up to 100 pages per run. Everything runs on your device, so very large files can be slow on older phones.'
      ),
      item(
        'What happens if a file cannot reach the KB size I chose?',
        'The tool still gives you its best result but marks it “Target not reached” and shows the actual size, so you never download a file that silently misses your limit. For photos, lower the pixel size a little or crop away background; plain, evenly lit backgrounds compress much better than detailed ones. For PDFs, try the next size up or remove pages you do not need.'
      ),
      item(
        'What happens to transparent areas in PNG or WebP images?',
        'JPG cannot store transparency, so transparent areas are filled with a solid colour, usually white. The Image Compressor, the format converters and Resize Image (px, cm, inch) warn you before processing when this will happen. To keep transparency, save as PNG instead, for example with WebP to PNG.'
      ),
      item(
        'Will resizing stretch my photo?',
        'Not unless you ask it to. Resize Image in KB crops the photo to the shape you enter, and you can move and zoom the crop frame before processing. Resize Image (px, cm, inch) lets you choose Crop to fit, Add border (keeps the whole picture) or Stretch, which fills the size but may distort faces.'
      ),
      item(
        'Is the output a real JPG, or just a renamed file?',
        'A real one. Each output is encoded in the format it is named for, and the Photo Size Checker can confirm the real format, pixel size and KB of any image before you upload it.'
      ),
    ],
  },
  {
    id: 'pdf',
    heading: 'PDFs',
    items: [
      item(
        'Will text in my PDF stay selectable after compression?',
        'KbSnap first recompresses only the images inside the PDF and leaves the text layer alone, so typed text stays sharp and selectable. If that is not enough to reach your size, it renders each page as an image instead, and text can no longer be selected or searched. The result panel tells you which method was used.'
      ),
      item(
        'Does converting a PDF to JPG or PNG keep the text selectable?',
        'No. Each page becomes a picture, so text in the image cannot be selected, searched or copied. Keep the original PDF if you need the text.'
      ),
      item(
        'Can I open password-protected PDFs?',
        'No. Remove the password in your PDF viewer first, then add the unlocked copy.'
      ),
      item(
        'Do merge, split, organize and rotate reduce quality?',
        'No. Those tools copy the original pages into a new PDF without re-encoding them, so text and images are unchanged. Only Compress PDF, and Merge PDF when you set a size limit, change image quality.'
      ),
    ],
  },
  {
    id: 'signatures',
    heading: 'Signatures',
    items: [
      item(
        'How do I get a clean signature image without a scanner?',
        'A phone photo works. Sign on plain white paper, lay it flat in even daylight, and keep the signature as the only thing in frame. Signature Resizer then turns the grey paper white, lets you crop and adjust contrast, and saves it at the size you set.'
      ),
      item(
        'Which pen works best?',
        'A fine ballpoint or gel pen (0.5–0.7mm) in black or dark blue photographs and compresses more cleanly than a thick marker or light-coloured ink. If the instructions you were given name a colour, use that one.'
      ),
      item(
        'Why does my signature look faint or thick after compressing?',
        'Very thin or very light strokes lose contrast when a file is squeezed to a few KB, while thick strokes can merge. Use a medium pen, raise the contrast in the tool, or allow a slightly higher KB limit if you can.'
      ),
      item(
        'Should I draw my signature with a mouse or trackpad?',
        'Usually not. A drawn signature often looks different in stroke weight from the one you sign on paper. When a site asks for an image of your signature, photograph or scan your normal handwritten signature.'
      ),
    ],
  },
  {
    id: 'help',
    heading: 'Help and support',
    items: [
      item(
        'Is KbSnap free?',
        'Yes. There is no account, payment, daily limit or watermark. The site is supported by ads, which never have access to the files you process.'
      ),
      item(
        'How do I report a problem?',
        'Use the contact form or email support@kbsnap.in. Tell us which tool you used, what you expected and what happened, but do not attach personal documents. Reports are read and the tool or guide is fixed.'
      ),
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = FAQ_SECTIONS.flatMap((section) => section.items);
