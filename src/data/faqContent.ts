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
    name: 'Does the date/name overlay use today\'s date automatically?',
    acceptedAnswer: {
      text: 'Yes, for exams that require it; you can also enter your name. The overlay is optional and only appears for exams that support it (like SSC, NEET, UPSC).',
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
  'ssc-cgl': 'Mandatory date-of-photo overlay: format is DD-MM-YYYY. Your signature must use black ink.',
  'ssc-chsl': 'Date overlay required in SSC format. Signature must be on plain, unlined paper.',
  'ssc-gd': 'Photo requires date overlay and your name. Signature: RRB/IBPS standard (black ink mandatory).',
  'ssc-mts': 'Name and date overlay both required. Signature must match your identity proof signature.',
  'upsc': 'Name and date-of-photo overlay optional but recommended. Signature must be consistent across all documents.',
  'neet-ug': 'Postcard photo specification: head size must be 50% of frame. Signature must use running script, not block letters.',
  'neet-pg': 'Similar to NEET UG rules. Some states have variant signature rules; verify with your exam center.',
  'jee-main': 'Photograph size is strict. Signature must match Aadhaar or PAN exactly.',
  'gate': 'Signature must be consistent across application. No alterations or corrections allowed.',
  'ibps-po': 'Black ink mandatory for signatures. Date overlay not required but dimensions are strict.',
  'rrb-ntpc': 'RRB explicitly rejects blue ink; black ink only. Signature matches bank form signature.',
  'bank-po': 'Signature consistency checked across documents. No stylized signatures or alternate styles.',
};

// Generate per-exam FAQ from exam specs
export function generateExamFAQ(exam: any): Array<{ name: string; acceptedAnswer: { text: string } }> {
  const faq: Array<{ name: string; acceptedAnswer: { text: string } }> = [];

  // Generate template questions from specs
  if (exam.photo) {
    const { w, h, minKB, maxKB } = exam.photo;
    faq.push({
      name: `What's the exact photo size for ${exam.name}?`,
      acceptedAnswer: {
        text: `${exam.name} requires a photo of ${w}×${h}px, between ${minKB}-${maxKB}KB, in JPG format.`,
      },
    });
  }

  if (exam.signature) {
    const { w, h, minKB, maxKB } = exam.signature;
    faq.push({
      name: `What are the signature requirements for ${exam.name}?`,
      acceptedAnswer: {
        text: `Signature dimensions must be ${w}×${h}px, between ${minKB}-${maxKB}KB. Use black ink on plain white paper.`,
      },
    });
  }

  // Add exam-specific note if available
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
