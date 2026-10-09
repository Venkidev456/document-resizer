// Hand-written page copy for exam pages that follow the exam page model (SEO plan T2):
// a query-matching H1, and a short answer table at the top with a "Last verified" date.
// Add an exam here only after its preset is verified in spec-verification.json, and take every
// value in `quickAnswer` from that official source. Write original text; never copy competitor tables.

import { withBrand } from '@/lib/titles';

export interface QuickAnswerRow {
  document: string;
  /** File size limit, or what to do when there is no file to upload. */
  size: string;
  dimensions: string;
  format: string;
}

export interface ExamPageContent {
  /** Page H1. Name the exam and the document; do not use the word "official". */
  h1: string;
  /** One-line intro under the H1. */
  intro: string;
  /** <title>, at most 60 characters. */
  title: string;
  /** Meta description, at most 160 characters. */
  description: string;
  quickAnswer: QuickAnswerRow[];
  /** Short note under the table, for anything the table cannot say. */
  quickAnswerNote?: string;
}

export const EXAM_PAGE_CONTENT: Record<string, ExamPageContent> = {
  'ssc-selection-post': {
    h1: 'SSC Selection Post Photo and Signature Size: Resize to the Exact Limit',
    intro:
      'For Selection Post Phase-XIV, SSC takes your photo live inside the application form, so you only upload the signature. It has to be a JPEG between 10KB and 20KB. Resize it below in your browser; nothing is uploaded to KbSnap.',
    title: withBrand('SSC Selection Post Signature Size 2026: 10–20KB, 6×2 cm'),
    description:
      'SSC Selection Post: photo is taken live in the form; signature is a 10–20KB JPEG, about 6 × 2 cm. Resize it to the exact limit, free. Checked Sep 2026.',
    quickAnswer: [
      {
        document: 'Photo',
        size: 'No file to upload. Taken live in the form',
        dimensions: 'Set by the live capture',
        format: 'Camera capture',
      },
      {
        document: 'Signature',
        size: '10–20KB',
        dimensions: 'About 6.0 × 2.0 cm (KbSnap: 708 × 236 px)',
        format: 'JPEG',
      },
    ],
    quickAnswerNote:
      'Take off any cap, mask or spectacles before the live photo. If your form asks you to upload a photo file instead, use the Photo step below and check the KB range shown in the form.',
  },
  'ssc-cgl': {
    h1: 'SSC CGL Signature Size 2026: 10–20KB, 6 × 2 cm, and a Live Photo',
    intro:
      'In the SSC CGL 2026 form your photo is taken live through a webcam or phone, so the only image you upload is your signature: a JPEG between 10KB and 20KB, about 6 cm wide and 2 cm high. Resize it below; nothing is uploaded to KbSnap.',
    title: withBrand('SSC CGL Signature Size 2026: 10–20KB, 6×2 cm (Live Photo)'),
    description:
      'SSC CGL 2026: the photo is captured live in the form; the signature is a 10–20KB JPEG, about 6 × 2 cm. Resize it to the exact range, free. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: 'No file to upload. Taken live in the form', dimensions: 'Set by the live capture', format: 'Webcam or phone camera' },
      { document: 'Signature', size: '10–20KB', dimensions: 'About 6.0 × 2.0 cm (KbSnap: 708 × 236 px)', format: 'JPEG/JPG' },
    ],
    quickAnswerNote:
      'For the live photo, remove any cap, mask or spectacles and sit in front of a plain background. A blurred signature, or one that fills only a small part of the box, is rejected.',
  },
  'ssc-chsl': {
    h1: 'SSC CHSL Signature Size: 10–20KB, 6 × 2 cm, and a Live Photo',
    intro:
      'The latest SSC CHSL notice (2025) says the photo is captured live in the application, so you upload only the signature: a JPEG between 10KB and 20KB, about 6 cm wide and 2 cm high. Resize it below in your browser.',
    title: withBrand('SSC CHSL Signature Size: 10–20KB, 6×2 cm (Live Photo)'),
    description:
      'SSC CHSL (latest notice, 2025): the photo is captured live; the signature is a 10–20KB JPEG, about 6 × 2 cm. Resize it to the exact range. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: 'No file to upload. Taken live in the form', dimensions: 'Set by the live capture', format: 'Webcam or phone camera' },
      { document: 'Signature', size: '10–20KB', dimensions: 'About 6.0 × 2.0 cm (KbSnap: 708 × 236 px)', format: 'JPEG/JPG' },
    ],
    quickAnswerNote: 'An old passport photo cannot replace the live capture. Sign large on plain white paper and crop close to the ink so the signature is not blurred or miniature.',
  },
  'ssc-mts': {
    h1: 'SSC MTS Signature Size: 10–20KB, 6 × 2 cm, and a Live Photo',
    intro:
      'The latest SSC MTS notice (2025) says the application captures your photo live and a photograph you already have must not be used. The signature is still uploaded: a JPEG between 10KB and 20KB, about 6 × 2 cm.',
    title: withBrand('SSC MTS Signature Size: 10–20KB, 6×2 cm (Live Photo)'),
    description:
      'SSC MTS (latest notice, 2025): the photo is captured live, not uploaded; the signature is a 10–20KB JPEG, about 6 × 2 cm. Resize it free. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: 'No file to upload. Taken live in the form', dimensions: 'Set by the live capture', format: 'Webcam or phone camera' },
      { document: 'Signature', size: '10–20KB', dimensions: 'About 6.0 × 2.0 cm (KbSnap: 708 × 236 px)', format: 'JPEG/JPG' },
    ],
    quickAnswerNote: 'The signature box is about three times wider than it is tall. Sign on one horizontal line so it is not squeezed.',
  },
  'ssc-gd': {
    h1: 'SSC GD Signature Size 2026: 10–20KB, 6 × 2 cm, and a Live Photo',
    intro:
      'In the SSC GD Constable 2026 form the photo is captured live, so you upload only the signature: a JPEG between 10KB and 20KB, about 6 × 2 cm at 300 DPI and horizontally aligned. Resize it below in your browser.',
    title: withBrand('SSC GD Signature Size 2026: 10–20KB, 6×2 cm (Live Photo)'),
    description:
      'SSC GD 2026: the photo is captured live; the signature is a 10–20KB JPEG, about 6 × 2 cm at 300 DPI. Miniature signatures get rejected. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: 'No file to upload. Taken live in the form', dimensions: 'Set by the live capture', format: 'Webcam or phone camera' },
      { document: 'Signature', size: '10–20KB', dimensions: 'About 6.0 × 2.0 cm at 300 DPI (KbSnap: 708 × 236 px)', format: 'JPEG/JPG' },
    ],
    quickAnswerNote: 'The notice names a miniature signature as the main reason for rejection. Make the signature fill most of the box, written on one horizontal line.',
  },
  'ssc-steno': {
    h1: 'SSC Stenographer Grade C & D Signature Size 2026 and Live Photo',
    intro:
      'For SSC Stenographer 2026 the photo is captured live in the application, so you upload only the signature: a JPEG between 10KB and 20KB, about 6 cm wide and 2 cm high. Resize it below; nothing is uploaded to KbSnap.',
    title: withBrand('SSC Steno Signature Size 2026: 10–20KB, 6×2 cm (Live Photo)'),
    description:
      'SSC Stenographer Grade C & D 2026: the photo is captured live; the signature is a 10–20KB JPEG, about 6 × 2 cm. Resize it free. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: 'No file to upload. Taken live in the form', dimensions: 'Set by the live capture', format: 'Webcam or phone camera' },
      { document: 'Signature', size: '10–20KB', dimensions: 'About 6.0 × 2.0 cm (KbSnap: 708 × 236 px)', format: 'JPEG/JPG' },
    ],
    quickAnswerNote: 'Blurred or miniature signatures are rejected. Sign large on plain white paper and crop close to the ink.',
  },
  ibps: {
    h1: 'IBPS (PO/Clerk) Photo, Signature, Thumb and Declaration Size 2026',
    intro:
      'The IBPS PO 2026 notification lists four uploads, each with its own size: photo, signature in black ink, left thumb impression and a handwritten declaration. The table below has all four; resize each one in your browser.',
    title: withBrand('IBPS Photo & Signature Size 2026: 200×230 px, 140×60 px'),
    description:
      'IBPS PO 2026: photo 200×230 px, 20–50KB; signature 140×60 px, 10–20KB in black ink; thumb 240×240 px; declaration 800×400 px. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: '20–50KB', dimensions: '200 × 230 px (preferred)', format: 'JPG (KbSnap output)' },
      { document: 'Signature', size: '10–20KB', dimensions: '140 × 60 px (preferred), black ink', format: 'JPG (KbSnap output)' },
      { document: 'Left thumb impression', size: '20–50KB', dimensions: '240 × 240 px', format: 'JPG (KbSnap output)' },
      { document: 'Handwritten declaration', size: '50–100KB', dimensions: '800 × 400 px', format: 'JPG (KbSnap output)' },
    ],
    quickAnswerNote: 'A live photo is also captured during the application, so the uploaded photo should look like you do now.',
  },
  'sbi-clerk': {
    h1: 'SBI Clerk Photo, Signature, Thumb and Declaration Size 2026',
    intro:
      'The SBI Junior Associates 2026 advertisement sets four uploads: photo, signature in black ink, left thumb impression and an English handwritten declaration. Signatures and declarations in capital letters are not accepted.',
    title: withBrand('SBI Clerk Photo & Signature Size 2026: 200×230, 140×60 px'),
    description:
      'SBI Clerk 2026: photo 200×230 px, 20–50KB; signature 140×60 px, 10–20KB, black ink, not in capitals; thumb 240×240; declaration 800×400. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: '20–50KB', dimensions: '200 × 230 px (preferred); no cap, hat or dark glasses', format: 'JPG (KbSnap output)' },
      { document: 'Signature', size: '10–20KB', dimensions: '140 × 60 px (preferred), black ink', format: 'JPG (KbSnap output)' },
      { document: 'Left thumb impression', size: '20–50KB', dimensions: '240 × 240 px (3 × 3 cm at 200 DPI)', format: 'JPG (KbSnap output)' },
      { document: 'Handwritten declaration', size: '50–100KB', dimensions: '800 × 400 px (10 × 5 cm at 200 DPI)', format: 'JPG (KbSnap output)' },
    ],
    quickAnswerNote: 'Write the declaration in English with black ink. A signature or declaration in capital letters is not accepted.',
  },
  'sbi-po': {
    h1: 'SBI PO Photo, Signature, Thumb and Declaration Size 2026-27',
    intro:
      'The SBI PO 2026-27 advertisement sets four uploads: photo, signature, left thumb impression and an English handwritten declaration in black ink. A signature in capital letters is not accepted.',
    title: withBrand('SBI PO Photo & Signature Size 2026: 200×230, 140×60 px'),
    description:
      'SBI PO 2026-27: photo 200×230 px, 20–50KB; signature 140×60 px, 10–20KB; thumb 240×240 px; declaration 800×400 px, 50–100KB. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: '20–50KB', dimensions: '200 × 230 px (preferred)', format: 'JPG (KbSnap output)' },
      { document: 'Signature', size: '10–20KB', dimensions: '140 × 60 px (preferred), not in capital letters', format: 'JPG (KbSnap output)' },
      { document: 'Left thumb impression', size: '20–50KB', dimensions: '240 × 240 px (3 × 3 cm at 200 DPI)', format: 'JPG (KbSnap output)' },
      { document: 'Handwritten declaration', size: '50–100KB', dimensions: '800 × 400 px (10 × 5 cm at 200 DPI)', format: 'JPG (KbSnap output)' },
    ],
    quickAnswerNote: 'The declaration is the largest file in the form. Do not compress it to signature size.',
  },
  'neet-ug': {
    h1: 'NEET UG 2026 Photo Size 10–200KB and Signature Size 10–100KB',
    intro:
      'The NEET (UG) 2026 bulletin sets file sizes, not pixel sizes: photo 10–200KB, signature 10–100KB and finger and thumb impressions 10–200KB, all in JPG/JPEG. Your face, ears visible and no mask, should cover about 80% of the photo.',
    title: withBrand('NEET UG 2026 Photo Size 10–200KB, Signature 10–100KB'),
    description:
      'NEET UG 2026: photo 10–200KB, face 80% of the frame on white; signature 10–100KB; thumb impressions 10–200KB; all JPG. Resize free. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: '10–200KB', dimensions: 'No fixed pixel size; face 80% of the photo, white background (KbSnap: 275 × 354 px)', format: 'JPG/JPEG' },
      { document: 'Signature', size: '10–100KB', dimensions: 'No fixed pixel size (KbSnap: 275 × 118 px)', format: 'JPG/JPEG' },
      { document: 'Finger and thumb impressions', size: '10–200KB', dimensions: 'No fixed pixel size', format: 'JPG/JPEG' },
    ],
    quickAnswerNote: 'A live photograph is also captured while you fill in the form, so the uploaded photo should be recent.',
  },
  'jee-main': {
    h1: 'JEE Main 2026 Photo Size 10–200KB and Signature Size 10–100KB',
    intro:
      'The JEE (Main) 2026 bulletin asks for a recent colour photo of 10–200KB and a signature of 10–100KB, both JPG/JPEG. There is no fixed pixel size, but your face, ears visible and no mask, should cover about 80% of the photo.',
    title: withBrand('JEE Main 2026 Photo Size 10–200KB, Signature 10–100KB'),
    description:
      'JEE Main 2026: colour photo 10–200KB, face 80% of the frame on a white background; signature 10–100KB; both JPG. Resize free. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: '10–200KB', dimensions: 'No fixed pixel size; colour, face 80% of the photo, white background (KbSnap: 275 × 354 px)', format: 'JPG/JPEG' },
      { document: 'Signature', size: '10–100KB', dimensions: 'No fixed pixel size (KbSnap: 275 × 118 px)', format: 'JPG/JPEG' },
    ],
    quickAnswerNote: 'A live photograph is also captured while you fill in the form, so the uploaded photo should look like you do now.',
  },
  'neet-pg': {
    h1: 'NEET PG 2026 Photo and Signature Size: Each File Under 80KB',
    intro:
      'The NEET-PG 2026 bulletin and image upload instructions (NBEMS) ask for a colour photo, a signature and a thumb impression, each a JPG/JPEG under 80KB. The signature and thumb impression go inside a 3.5 cm × 1.5 cm box, cropped to the box.',
    title: withBrand('NEET PG 2026 Photo & Signature Size: Each Under 80KB, JPG'),
    description:
      'NEET PG 2026: photo, signature and thumb impression each under 80KB, JPG. Signature in a 3.5 × 1.5 cm box; photo on white, face 70–80%. Checked Oct 2026.',
    quickAnswer: [
      { document: 'Photo', size: 'Under 80KB', dimensions: 'Face 70–80% of the frame, white background (KbSnap: 350 × 450 px)', format: 'JPG/JPEG' },
      { document: 'Signature', size: 'Under 80KB', dimensions: 'Signed in a 3.5 × 1.5 cm box, cropped to it (KbSnap: 350 × 150 px)', format: 'JPG/JPEG' },
      { document: 'Thumb impression', size: 'Under 80KB', dimensions: '3.5 × 1.5 cm box', format: 'JPG/JPEG' },
    ],
    quickAnswerNote: 'The photo must be taken within the last 3 months. Selfies, spectacles and caps are not allowed. Sign in black or dark blue ink.',
  },
  'ugc-net': {
    h1: 'UGC NET (NTA) 2026: Photo 10–200KB, Signature 10–30KB Safe Range',
    intro:
      'The UGC-NET June 2026 bulletin asks for a photo of 10–200KB and a signature in running handwriting. It gives two signature ranges, 10–50KB and 4–30KB, so KbSnap targets 10–30KB, which satisfies both.',
    title: withBrand('UGC NET 2026 Photo 10–200KB, Signature 10–30KB (Safe Range)'),
    description:
      'UGC NET June 2026: photo 10–200KB, face 80% on white. The bulletin gives two signature ranges; a 10–30KB signature meets both. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: '10–200KB', dimensions: 'Face 80% of the photo, white background (KbSnap: 413 × 531 px)', format: 'JPG (KbSnap output)' },
      { document: 'Signature', size: '10–30KB (meets both bulletin ranges)', dimensions: 'Running handwriting, blue or black ink (KbSnap: 400 × 200 px)', format: 'JPG (KbSnap output)' },
    ],
    quickAnswerNote: 'Block capitals, pencil or coloured paper do not meet the signature rule. Sign on white paper.',
  },
  gate: {
    h1: 'GATE (Engineering) 2027 Photo and Signature Size and Pixel Limits',
    intro:
      'GATE 2027 (IIT Madras) gives pixel ranges rather than one exact size: photo 200×260 to 530×690 px and 5–600KB, signature 250×80 to 580×180 px and 3–300KB, both JPG. The signature must also cover 70–80% of its cropped image.',
    title: withBrand('GATE 2027 Photo & Signature Size: 5–600KB, 3–300KB'),
    description:
      'GATE 2027: photo 200×260–530×690 px, 5–600KB, width ÷ height 0.66–0.89; signature 250×80–580×180 px, 3–300KB, ink 70–80% of image. Checked Oct 2026.',
    quickAnswer: [
      { document: 'Photo', size: '5–600KB', dimensions: '200×260 to 530×690 px; width ÷ height 0.66–0.89; face 60–70% (KbSnap: 413 × 531 px)', format: 'JPEG/JPG' },
      { document: 'Signature', size: '3–300KB', dimensions: '250×80 to 580×180 px; 2.75–3.75 times wider than tall; ink covers 70–80% (KbSnap: 560 × 160 px)', format: 'JPEG/JPG' },
    ],
    quickAnswerNote: 'The photo must be in colour on a plain white background. Sign in black or dark blue ink; initials only or all capital letters are not accepted.',
  },
  ctet: {
    h1: 'CTET / State TET Photo Size 10–100KB, Signature 3–30KB (CTET 2026)',
    intro:
      'The CTET September 2026 bulletin (CBSE) asks for a 3.5 × 4.5 cm photo of 10–100KB and a 3.5 × 1.5 cm signature of 3–30KB, both JPG/JPEG. State TETs set their own limits, so check your state notification for those.',
    title: withBrand('CTET 2026 Photo Size 10–100KB, Signature 3–30KB'),
    description:
      'CTET September 2026: photo 3.5 × 4.5 cm, 10–100KB; signature 3.5 × 1.5 cm, 3–30KB; both JPG/JPEG. Crop, don’t stretch. Resize free. Checked Sep 2026.',
    quickAnswer: [
      { document: 'Photo', size: '10–100KB', dimensions: '3.5 × 4.5 cm (KbSnap: 350 × 450 px)', format: 'JPG/JPEG' },
      { document: 'Signature', size: '3–30KB', dimensions: '3.5 × 1.5 cm (KbSnap: 350 × 150 px)', format: 'JPG/JPEG' },
    ],
    quickAnswerNote: 'These are the CTET (CBSE) rules. A state TET may use different sizes; check its own notification.',
  },
};

export function getExamPageContent(examId: string): ExamPageContent | undefined {
  return EXAM_PAGE_CONTENT[examId];
}
