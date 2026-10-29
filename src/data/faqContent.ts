// FAQ content shown on /faq.

export const universalFAQ = [
  {
    name: 'Is my photo uploaded to a server?',
    acceptedAnswer: {
      text: 'No. Cropping, resizing, and compression all happen in your browser using the Canvas API. The file never leaves your device.',
    },
  },
  {
    name: 'Why do different forms need different sizes?',
    acceptedAnswer: {
      text: 'Each organisation sets its own upload rules for its portal, and there is no shared standard. That is why KbSnap asks you to type the pixel size and KB limit from your own form instead of guessing.',
    },
  },
  {
    name: 'My output is still slightly over the KB limit — what do I do?',
    acceptedAnswer: {
      text: 'Lower the pixel size a little first. A plainer background and better lighting in the source photo also help, because detailed backgrounds compress less efficiently at a given quality level.',
    },
  },
  {
    name: 'Can I use a photo I already have on my phone?',
    acceptedAnswer: {
      text: 'Yes, as long as it meets the framing rules (front-facing, plain background) — the tool handles the technical crop/resize/compress.',
    },
  },
  {
    name: 'Where do I find the size my form needs?',
    acceptedAnswer: {
      text: 'In the upload or scanning instructions of the form\'s official notice. Look for the width and height in pixels (or cm) and the minimum and maximum KB, then enter them in Resize Image in KB.',
    },
  },
  {
    name: 'Can I print my name and date on the photo?',
    acceptedAnswer: {
      text: 'Yes. The Add Name & Date on Photo tool works for any size. The date is printed as DD/MM/YYYY in a white strip below the photo or over its bottom edge.',
    },
  },
  {
    name: 'Why JPG and not PNG?',
    acceptedAnswer: {
      text: 'Most application portals accept only JPG/JPEG for photos and signatures. PNG, WebP and iPhone HEIC uploads are converted to real JPG automatically.',
    },
  },
  {
    name: 'Is this free?',
    acceptedAnswer: {
      text: 'Yes, no account or payment required. KbSnap is free to use and supported by ads.',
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
