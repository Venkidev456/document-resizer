export interface RejectionReason {
  id: string;
  title: string;
  description: string;
  category: 'universal' | 'signature-specific' | 'exam-specific';
  examIds?: string[]; // optional, for exam-specific reasons
  howToFix: string;
}

export const REJECTION_REASONS: RejectionReason[] = [
  {
    id: 'wrong-dimensions',
    title: 'Wrong Dimensions',
    description: 'Photo dimensions do not match exam requirements (e.g., submitted 413×531px when exam required 275×354px).',
    category: 'universal',
    howToFix: 'Use kbsnap.in to crop to the exact target dimensions. The tool locks the aspect ratio and resizes to match your exam.',
  },
  {
    id: 'file-size-out-of-range',
    title: 'File Size Out of Range',
    description: 'Photo file size exceeds the maximum allowed KB (e.g., submitted 150KB when max was 50KB).',
    category: 'universal',
    howToFix: 'Compress the photo by reducing JPEG quality. kbsnap.in uses binary-search compression to automatically hit the KB range.',
  },
  {
    id: 'not-real-jpeg',
    title: 'Not a Real JPEG',
    description: 'File is renamed with .jpg extension but is actually a PNG, WebP, or HEIC (portal detects via magic bytes).',
    category: 'universal',
    howToFix: 'Always re-encode to a real JPEG. Use kbsnap.in, which always outputs a properly-encoded JPEG regardless of input format.',
  },
  {
    id: 'exif-orientation-wrong',
    title: 'Orientation Wrong (Mobile Photos)',
    description: 'Photo uploaded sideways or upside-down due to incorrect EXIF rotation flag (common with iPhone/Android photos).',
    category: 'universal',
    howToFix: 'Use a tool that fixes EXIF orientation automatically. kbsnap.in handles this via createImageBitmap API.',
  },
  {
    id: 'heic-format',
    title: 'HEIC Format (iPhone Default)',
    description: 'Modern iPhones save photos as HEIC; portal does not accept HEIC renamed as .jpg.',
    category: 'universal',
    howToFix: 'Convert HEIC to JPEG before upload. kbsnap.in has built-in HEIC-to-JPEG conversion.',
  },
  {
    id: 'face-not-centered',
    title: 'Face Not Centered or Too Small',
    description: 'Head is off-center, tilted, too small, or partially cut off in the crop frame.',
    category: 'universal',
    howToFix: 'During crop phase, reposition your face in the center of the crop frame. Let the tool resize; don\'t pre-crop manually.',
  },
  {
    id: 'bad-lighting',
    title: 'Bad Lighting: Too Dark or Too Bright',
    description: 'Photo has harsh shadows, is underexposed, or is blown out. Portal\'s contrast validation fails.',
    category: 'universal',
    howToFix: 'Retake the photo with better lighting (natural sunlight, no shadows). Use kbsnap.in\'s brightness/contrast sliders to fine-tune.',
  },
  {
    id: 'bad-background',
    title: 'Background Not Plain',
    description: 'Background is colored, has texture, or shadows. Portal expects a white or light-colored, featureless background.',
    category: 'universal',
    howToFix: 'Retake against a plain white wall or white bedsheet backdrop. Ensure even, shadowless lighting.',
  },
  {
    id: 'specs-drift',
    title: 'Specs Drift (Notification Changed)',
    description: 'Photo dimensions/size changed between notifications. You used old specs; new notification requires different size.',
    category: 'universal',
    howToFix: 'Always check the current official notification before uploading. kbsnap.in shows a "Report Wrong Preset" link for data-integrity issues.',
  },
  {
    id: 'glare-or-reflection',
    title: 'Glare, Glasses Reflection, or Obscured Eyes',
    description: 'Light reflects off glasses, camera flash creates glare, or eyes are obscured. Portal auto-validation flags as unclear.',
    category: 'universal',
    howToFix: 'Retake without glasses or reposition the light source to avoid reflection. Use daylight instead of flash.',
  },
  {
    id: 'blue-ink-rrb',
    title: 'Blue Ink (RRB NTPC & Group D)',
    description: 'RRB NTPC and Group D reject blue ink signatures as of 2026. Only black ink is accepted.',
    category: 'signature-specific',
    examIds: ['rrb-ntpc', 'rrb-group-d'],
    howToFix: 'Retake your signature using black ink only (ballpoint, gel pen, fountain pen with black ink). Blue ink is rejected.',
  },
  {
    id: 'signature-too-light',
    title: 'Signature Too Light',
    description: 'Faint ink fails portal contrast validation. Signature does not stand out against the background.',
    category: 'signature-specific',
    howToFix: 'Use a pen with darker ink (black preferred). In kbsnap.in, use the signature-cleanup threshold slider to darken faint ink.',
  },
  {
    id: 'signature-too-large',
    title: 'Signature Fills Entire Frame',
    description: 'Signature is cropped too tightly; no margin. Portal expects space around the signature.',
    category: 'signature-specific',
    howToFix: 'Retake the signature with margins. During crop, reposition the signature lower in the frame so there is margin above and below.',
  },
  {
    id: 'multiple-signatures-merged',
    title: 'Multiple Signatures in One Image (When Separate Needed)',
    description: 'Exam requires three separate signatures (e.g., UPSC), but you merged them manually into one image.',
    category: 'signature-specific',
    howToFix: 'Sign three times, one below the other, on one sheet of white paper, then scan it and resize that single image to the UPSC size and KB limit.',
  },
  {
    id: 'signature-aspect-ratio-wrong',
    title: 'Signature Aspect Ratio Wrong',
    description: 'Exam specifies 4:1 ratio (e.g., 400×200px), but you cropped 1:1 or other ratio.',
    category: 'signature-specific',
    howToFix: 'kbsnap.in locks the aspect ratio during crop; you cannot accidentally crop to the wrong ratio. The tool ensures aspect ratio matches the exam spec.',
  },
  {
    id: 'missing-date-ssc',
    title: 'Missing Date (SSC)',
    description: 'SSC CGL, CHSL, GD, and MTS require the date on the photo. Date is completely missing.',
    category: 'exam-specific',
    examIds: ['ssc-cgl', 'ssc-chsl', 'ssc-gd', 'ssc-mts'],
    howToFix: 'Tick "Print name & date on photo" on the exam page or the Add Name & Date on Photo tool and enter the date of photo. It is printed as DD/MM/YYYY before compressing.',
  },
  {
    id: 'wrong-date-format',
    title: 'Date in Wrong Format (SSC)',
    description: 'Date is present but in wrong format (e.g., "September 5, 2026" instead of "05/09/2026").',
    category: 'exam-specific',
    examIds: ['ssc-cgl', 'ssc-chsl', 'ssc-gd', 'ssc-mts', 'tnpsc', 'neet-ug'],
    howToFix: 'Use DD/MM/YYYY or DD-MM-YYYY format. kbsnap.in will format it correctly if you provide the date in the tool.',
  },
  {
    id: 'missing-name-date-neet',
    title: 'Missing Name & Date (NEET)',
    description: 'NEET UG and PG require the candidate\'s name and date on the photo. One or both are missing.',
    category: 'exam-specific',
    examIds: ['neet-ug', 'neet-pg'],
    howToFix: 'Toggle "Add Name & Date" in kbsnap.in. Enter your full name and today\'s date. The tool overlays both before compressing.',
  },
  {
    id: 'postcard-mismatch-neet',
    title: 'Postcard Photo Doesn\'t Match Portal Photo (NEET)',
    description: 'NEET requires a separate 4×6 inch postcard; your postcard photo differs from the portal-submitted photo.',
    category: 'exam-specific',
    examIds: ['neet-ug', 'neet-pg'],
    howToFix: 'Use the NEET Postcard Generator tool (Phase 2 in kbsnap.in) to generate a postcard from the same photo. Ensures perfect match.',
  },
];

export function getRejectionReasonById(id: string): RejectionReason | undefined {
  return REJECTION_REASONS.find((reason) => reason.id === id);
}

export function getRejectionReasonsByCategory(category: string): RejectionReason[] {
  return REJECTION_REASONS.filter((reason) => reason.category === category);
}

export function getRejectionReasonsByExam(examId: string): RejectionReason[] {
  return REJECTION_REASONS.filter((reason) => reason.examIds?.includes(examId));
}

export function getAllRejectionReasons(): RejectionReason[] {
  return REJECTION_REASONS;
}

export function getUniversalRejectionReasons(): RejectionReason[] {
  return REJECTION_REASONS.filter((reason) => reason.category === 'universal');
}

export function getSignatureRejectionReasons(): RejectionReason[] {
  return REJECTION_REASONS.filter((reason) => reason.category === 'signature-specific');
}
