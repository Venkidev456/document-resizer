import { getExamById } from './exams';
import { getSpecVerification, getVerifiedExamIds } from './specVerification';
import { LIVE_PHOTO_CAPTURE } from './livePhotoCapture';
import type { UploadRules } from '@/lib/uploadCheck';

export interface CheckPreset {
  id: string;
  examId: string;
  examName: string;
  document: 'photo' | 'signature';
  rules: UploadRules;
  pixelsPreferred: boolean;
  officialSummary: string;
  sourceUrl: string;
  checkedOn: string;
}

// Only these notices state a pixel size (as "preferred"); others give cm, ranges or none, so pixels aren't checked.
const PIXEL_SIZE_EXAMS = new Set(['ibps', 'sbi-clerk', 'sbi-po']);

// The NEET-PG bulletin only sets a maximum ("less than 80KB"); KbSnap's 10KB floor is not an official rule.
const NO_OFFICIAL_MINIMUM = new Set(['neet-pg']);

/** Photo and signature presets for exams verified against an official notice, for the upload checker. */
export function getCheckPresets(): CheckPreset[] {
  const presets: CheckPreset[] = [];
  for (const examId of getVerifiedExamIds()) {
    const exam = getExamById(examId);
    const verification = getSpecVerification(examId);
    if (!exam || !verification.sourceUrl || !verification.officialSummary || !verification.checkedOn) continue;
    for (const doc of exam.documents) {
      if (doc.type !== 'photo' && doc.type !== 'signature') continue;
      if (doc.type === 'photo' && LIVE_PHOTO_CAPTURE[examId]) continue;
      const exactPixels = PIXEL_SIZE_EXAMS.has(examId);
      presets.push({
        id: `${examId}-${doc.type}`,
        examId,
        examName: exam.name,
        document: doc.type,
        rules: {
          minKB: NO_OFFICIAL_MINIMUM.has(examId) ? undefined : doc.spec.minKB,
          maxKB: doc.spec.maxKB,
          ...(exactPixels ? { width: doc.spec.w, height: doc.spec.h } : {}),
        },
        pixelsPreferred: exactPixels,
        officialSummary: verification.officialSummary,
        sourceUrl: verification.sourceUrl,
        checkedOn: verification.checkedOn,
      });
    }
  }
  return presets.sort((a, b) => a.examName.localeCompare(b.examName) || a.document.localeCompare(b.document));
}
