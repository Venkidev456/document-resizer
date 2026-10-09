// FAQ content for KbSnap - Universal and Signature-specific
// Used across homepage, exam pages, and guide pages

export const universalFAQ = [
  {
    name: 'Is my photo uploaded to a server?',
    acceptedAnswer: {
      text: 'No. Cropping, resizing, and compression all happen in your browser using the Canvas API. The file never leaves your device.',
    },
  },
  {
    name: 'Why do different exams need different sizes?',
    acceptedAnswer: {
      text: 'Each exam body sets its own portal validation rules independently — there\'s no shared standard across UPSC, SSC, banking, and state PSCs.',
    },
  },
  {
    name: 'My output is still slightly over the KB limit — what do I do?',
    acceptedAnswer: {
      text: 'Try a plainer background or better lighting in the source photo; heavily detailed backgrounds compress less efficiently at a given quality level.',
    },
  },
  {
    name: 'Can I use a photo I already have on my phone?',
    acceptedAnswer: {
      text: 'Yes, as long as it meets the framing rules (front-facing, plain background) — the tool handles the technical crop/resize/compress.',
    },
  },
  {
    name: 'What if my exam isn\'t listed?',
    acceptedAnswer: {
      text: 'Use Resize Image in KB and enter the pixel size and KB limit from your notification. It is linked from the "Can\'t find your exam?" section on the Tools page.',
    },
  },
  {
    name: 'Can I print my name and date on the photo?',
    acceptedAnswer: {
      text: 'Yes. Exam pages that need it show a "Print name & date on photo" option, and the Add Name & Date on Photo tool works for any size. The date is printed as DD/MM/YYYY in a white strip below the photo or over its bottom edge.',
    },
  },
  {
    name: 'Why JPG and not PNG?',
    acceptedAnswer: {
      text: 'Almost every exam portal requires JPG specifically; PNG or HEIC uploads (common from iPhones) are auto-converted.',
    },
  },
  {
    name: 'Is this free?',
    acceptedAnswer: {
      text: 'Yes, no account or payment required. KbSnap is a free tool for all candidates.',
    },
  },
];

export const signatureFAQ = [
  {
    name: 'Why was my signature rejected before?',
    acceptedAnswer: {
      text: 'The most common reasons: signed in block/capital letters instead of your normal running signature, or a visibly ruled/lined paper background.',
    },
  },
  {
    name: 'What ink color should I use?',
    acceptedAnswer: {
      text: 'Use the colour your notification names. Many recruitment notifications, including IBPS, ask for black ink; others, such as GATE, accept black or dark blue. If yours does not say, black is the safest choice.',
    },
  },
  {
    name: 'Does my signature need to match my ID proof?',
    acceptedAnswer: {
      text: 'Yes — use the same signature style you\'d use on a bank form or ID document, not a stylized alternate signature.',
    },
  },
  {
    name: 'Can I sign digitally with a stylus/trackpad instead of on paper?',
    acceptedAnswer: {
      text: 'Most portals expect a photographed/scanned handwritten signature; a trackpad-drawn signature can look noticeably different in stroke weight and may raise verification flags later.',
    },
  },
  {
    name: 'My signature looks too thin/thick after compressing — why?',
    acceptedAnswer: {
      text: 'A fine ballpoint or gel pen (0.5-0.7mm) scans and compresses more cleanly than a thick marker.',
    },
  },
  {
    name: 'What if I don\'t have a scanner?',
    acceptedAnswer: {
      text: 'A phone photo works fine; make sure the paper is flat, evenly lit, and the signature is the only thing in frame.',
    },
  },
];

// Exam-specific notes shown in the exam page FAQ. Only add a note that comes from the official
// notification or an official notice for that exam.
export const examSpecificNotesMap: { [key: string]: string } = {
  'ssc-cgl': 'The SSC CGL 2026 notice says the photograph is captured live while you fill in the form, so you do not upload a photo file. The signature is uploaded as a JPEG of 10–20KB, about 6.0 cm wide × 2.0 cm high; blurred or "miniature" signatures are rejected.',
  'ssc-chsl': 'The latest SSC CHSL notice says the photograph is captured live during the application. The signature is uploaded as a JPEG of 10–20KB, about 6.0 cm wide × 2.0 cm high; blurred or "miniature" signatures are rejected.',
  'ssc-gd': 'The SSC GD 2026 notice says the photograph is captured live during the application. The signature is uploaded as a JPEG of 10–20KB, about 6.0 cm × 2.0 cm at 300 DPI and horizontally aligned; "miniature" signatures are the main reason for rejection.',
  'ssc-mts': 'The latest SSC MTS notice says the application module captures your photograph live, so a pre-existing photo cannot be used. The signature is uploaded as a JPEG of 10–20KB, about 6.0 cm wide × 2.0 cm high.',
  'ssc-steno': 'The SSC Stenographer 2026 notice says the photograph is captured live during the application. The signature is uploaded as a JPEG of 10–20KB, about 6.0 cm wide × 2.0 cm high.',
  'ssc-selection-post': 'The SSC Selection Post Phase-XIV/2026 notice says the photograph is captured live during the application. The signature is uploaded as a JPEG of 10–20KB, about 6.0 cm wide × 2.0 cm high.',
  'ibps': 'The IBPS notification also asks for a left thumb impression (240×240 pixels, 20–50KB) and a handwritten declaration (800×400 pixels, 50–100KB), and a live photo is captured during the application. The signature must be in black ink.',
  'sbi-clerk': 'The SBI Junior Associates 2026 advertisement also asks for a left thumb impression (240×240 pixels, 20–50KB) and a handwritten English declaration in black ink (800×400 pixels, 50–100KB). Signatures and declarations in capital letters are not accepted.',
  'sbi-po': 'The SBI PO 2026-27 advertisement also asks for a left thumb impression (240×240 pixels, 20–50KB) and a handwritten English declaration in black ink (800×400 pixels, 50–100KB). Signatures in capital letters are not accepted.',
  'neet-ug': 'The NEET (UG) 2026 bulletin also asks for left and right hand fingers and thumb impressions (JPG, 10–200KB) and captures a live photograph while you fill in the form. Your face, with ears visible and no mask, should cover 80% of the photo against a white background.',
  'jee-main': 'The JEE (Main) 2026 bulletin asks for a colour photograph with your face (ears visible, no mask) covering 80% of the image against a white background. A live photograph is also captured while you fill in the form.',
  'ugc-net': 'The UGC-NET June 2026 bulletin gives two signature limits (10–50KB in the detailed instructions and 4–30KB in the summary), so KbSnap targets 10–30KB, which meets both. Sign in running handwriting with blue or black ink; a name in capital letters is not accepted as a signature.',
  'neet-pg': 'The NEET-PG 2026 bulletin asks for each file to be under 80KB, the signature to be signed in black or dark blue ink inside a 3.5 cm × 1.5 cm box, and a colour photo taken within the last 3 months against a white background.',
};

// Accepts both the raw JSON shape (exam.photo) and the transformed Exam shape (exam.documents).
function getDocSpec(exam: any, type: 'photo' | 'signature') {
  if (exam[type]) return exam[type];
  return exam.documents?.find((d: any) => d.type === type)?.spec;
}

// Generate per-exam FAQ from exam specs
export function generateExamFAQ(exam: any): Array<{ name: string; acceptedAnswer: { text: string } }> {
  const faq: Array<{ name: string; acceptedAnswer: { text: string } }> = [];
  const photo = getDocSpec(exam, 'photo');
  const signature = getDocSpec(exam, 'signature');

  if (photo) {
    const { w, h, minKB, maxKB } = photo;
    faq.push({
      name: `What photo size does KbSnap use for ${exam.name}?`,
      acceptedAnswer: {
        text: `The KbSnap preset for the ${exam.name} photo is ${w}×${h}px, ${minKB}–${maxKB}KB, in JPG format. Confirm these numbers in your current notification before you upload, and aim for the middle of the KB range so a re-save does not push the file over the limit.`,
      },
    });
  }

  if (signature) {
    const { w, h, minKB, maxKB } = signature;
    faq.push({
      name: `What signature size does KbSnap use for ${exam.name}?`,
      acceptedAnswer: {
        text: `The KbSnap preset for the ${exam.name} signature is ${w}×${h}px, ${minKB}–${maxKB}KB. Sign on plain white paper in the ink colour your notification asks for (black is the safest choice) and crop tightly so the signature is clearly readable.`,
      },
    });
    faq.push({
      name: `How do I reduce my ${exam.name} signature to ${minKB}–${maxKB}KB?`,
      acceptedAnswer: {
        text: `Upload your scanned signature in the Signature step above, adjust the crop, and process it. KbSnap resizes it to ${w}×${h}px and compresses it into the ${minKB}–${maxKB}KB range, then shows a pass/fail check before you download.`,
      },
    });
  }

  const specificNote = examSpecificNotesMap[exam.id];
  if (specificNote) {
    faq.push({
      name: `Any special rules for ${exam.name}?`,
      acceptedAnswer: {
        text: specificNote,
      },
    });
  }

  return faq;
}

export default {
  universalFAQ,
  signatureFAQ,
  examSpecificNotesMap,
  generateExamFAQ,
};
