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
      text: 'Use Custom Size and enter the dimensions from your notification directly. This appears in the "Can\'t find your exam?" section of the exam picker.',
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
      text: 'Black ink is safest across almost every exam; several (RRB, IBPS) now explicitly reject blue ink.',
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

// Top exams with traffic expected to have unique notes
// Add exam-specific content to these to avoid thin content penalties
export const examSpecificNotesMap: { [key: string]: string } = {
  'ssc-cgl': 'Recent SSC applications capture your photograph live through the application module or mySSC app, so you may not need to upload a photo file. The signature is still uploaded: sign inside a box and crop so the signature fills at least 80% of the image. Always check the current SSC CGL notification.',
  'ssc-chsl': 'SSC now captures the photograph live during the online application. Upload a clear signature on plain white paper that fills at least 80% of the cropped box. Verify details in the current SSC CHSL notification.',
  'ssc-gd': 'SSC captures the photograph live during the application. Keep your signature file within the KB limit and cropped tightly, as "miniature" signatures are a common rejection reason. Verify with the current SSC GD notification.',
  'ssc-mts': 'SSC captures the photograph live during the application. Your uploaded signature should fill at least 80% of the box and must not be in capital letters. Verify with the current SSC MTS notification.',
  'upsc': 'Name and date-of-photo overlay optional but recommended. Signature must be consistent across all documents.',
  'neet-ug': 'Postcard photo specification: head size must be 50% of frame. Signature must use running script, not block letters.',
  'neet-pg': 'Similar to NEET UG rules. Some states have variant signature rules; verify with your exam center.',
  'jee-main': 'Photograph size is strict. Signature must match Aadhaar or PAN exactly.',
  'gate': 'Signature must be consistent across application. No alterations or corrections allowed.',
  'ibps-po': 'Black ink mandatory for signatures. Date overlay not required but dimensions are strict.',
  'rrb-ntpc': 'RRB explicitly rejects blue ink; black ink only. Signature matches bank form signature.',
  'bank-po': 'Signature consistency checked across documents. No stylized signatures or alternate styles.',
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
      name: `What's the exact photo size for ${exam.name}?`,
      acceptedAnswer: {
        text: `${exam.name} photo uploads use ${w}×${h}px, between ${minKB}–${maxKB}KB, in JPG format. Aim for the middle of the KB range so a re-save does not push the file over the limit.`,
      },
    });
  }

  if (signature) {
    const { w, h, minKB, maxKB } = signature;
    faq.push({
      name: `What are the signature requirements for ${exam.name}?`,
      acceptedAnswer: {
        text: `The ${exam.name} signature should be ${w}×${h}px and between ${minKB}–${maxKB}KB. Sign in black or dark blue ink on plain white paper and crop tightly so the signature is clearly readable.`,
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
