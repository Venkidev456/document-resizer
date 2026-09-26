import type { DocumentSpec, Exam } from '@/data/exams';

// Builds exam-specific explanations from the spec data, so every exam page explains what
// its own numbers mean instead of repeating the same template text.

export interface ExamInsights {
  points: string[];
  tips: string[];
  sameSpecExams: Exam[];
}

const CATEGORY_LABELS: Record<string, string> = {
  Central: 'central government exams',
  Banking: 'banking exams',
  Police: 'police recruitment exams',
  StatePSC: 'state commission exams',
  Judiciary: 'judiciary exams',
  Academic: 'academic and teaching exams',
  Defence: 'defence exams',
  Other: 'other exams',
};

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function describeShape(spec: DocumentSpec): string {
  const { w, h } = spec;
  if (w === h) return 'a square (1:1)';
  const divisor = gcd(w, h);
  const rw = w / divisor;
  const rh = h / divisor;
  const ratio = rw <= 20 && rh <= 20 ? `${rw}:${rh}` : null;
  if (w < h) {
    const passportLike = Math.abs(w / h - 35 / 45) < 0.02;
    if (passportLike) return 'a portrait with the same shape as a 35×45mm passport photo';
    return `a portrait${ratio ? ` (${ratio})` : ''}, ${(h / w).toFixed(2)} times taller than it is wide`;
  }
  return `a wide box${ratio ? ` (${ratio})` : ''}, ${Number((w / h).toFixed(1))} times wider than it is tall`;
}

export function formatKB(kb: number): string {
  return kb >= 1024 ? `${Number((kb / 1024).toFixed(1))}MB` : `${kb}KB`;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Bytes available per pixel at the maximum KB — a rough measure of how hard compression will be. */
export function bytesPerPixel(spec: DocumentSpec): number {
  return (spec.maxKB * 1024) / (spec.w * spec.h);
}

function specKey(spec: DocumentSpec | undefined): string {
  return spec ? `${spec.w}x${spec.h}:${spec.minKB}-${spec.maxKB}` : '-';
}

function getSpec(exam: Exam, type: 'photo' | 'signature'): DocumentSpec | undefined {
  return exam.documents.find((d) => d.type === type)?.spec;
}

export function findSameSpecExams(exam: Exam, allExams: Exam[]): Exam[] {
  const key = `${specKey(getSpec(exam, 'photo'))}|${specKey(getSpec(exam, 'signature'))}`;
  return allExams.filter(
    (other) =>
      other.id !== exam.id &&
      `${specKey(getSpec(other, 'photo'))}|${specKey(getSpec(other, 'signature'))}` === key
  );
}

export function buildExamInsights(exam: Exam, allExams: Exam[]): ExamInsights {
  const points: string[] = [];
  const tips: string[] = [];
  const photo = getSpec(exam, 'photo');
  const signature = getSpec(exam, 'signature');
  const categoryExams = allExams.filter((e) => e.category === exam.category);
  const categoryName = CATEGORY_LABELS[exam.category] ?? `${exam.category} exams`;

  if (photo) {
    points.push(`The ${exam.name} photo is ${describeShape(photo)} at ${photo.w}×${photo.h} pixels.`);

    const categoryPhotoMax = categoryExams
      .map((e) => getSpec(e, 'photo')?.maxKB)
      .filter((kb): kb is number => typeof kb === 'number');
    if (categoryPhotoMax.length > 2) {
      const typical = median(categoryPhotoMax);
      const larger = categoryPhotoMax.filter((kb) => kb > photo.maxKB).length;
      const comparison =
        photo.maxKB < typical
          ? `stricter than the typical ${formatKB(typical)}`
          : photo.maxKB > typical
            ? `more generous than the typical ${formatKB(typical)}`
            : `the same as the typical limit`;
      const rank =
        larger > 0
          ? ` (${larger} of ${categoryPhotoMax.length} allow a larger file).`
          : photo.maxKB > typical
            ? ' — the highest photo limit in the group.'
            : '.';
      points.push(`Its ${formatKB(photo.maxKB)} photo limit is ${comparison} across the ${categoryPhotoMax.length} ${categoryName} on KbSnap${rank}`);
    }

    const bpp = bytesPerPixel(photo);
    if (bpp < 0.6) {
      tips.push(
        `${formatKB(photo.maxKB)} is tight for a ${photo.w}×${photo.h} photo. A plain light background and even lighting leave more of the file size for your face, so it stays sharp.`
      );
    } else if (bpp > 2) {
      tips.push(
        `${formatKB(photo.maxKB)} is plenty for a ${photo.w}×${photo.h} photo, so the output can stay at high JPEG quality. Don't shrink the file far below the limit — sharper is better.`
      );
    }

    if (photo.minKB > 0 && photo.maxKB / photo.minKB <= 3) {
      tips.push(
        `The photo must be at least ${photo.minKB}KB as well as at most ${photo.maxKB}KB. A file that is too small is rejected too, so check both numbers in the result before you download.`
      );
    }
  }

  if (signature) {
    points.push(`The signature box is ${describeShape(signature)} at ${signature.w}×${signature.h} pixels, ${signature.minKB}–${signature.maxKB}KB.`);
    const wide = signature.w / signature.h;
    if (wide >= 3) {
      tips.push('The signature box is very wide. Sign on one line and crop tightly above and below the ink so it fills the frame.');
    } else if (wide <= 1.2) {
      tips.push('The signature box is almost square, so leave some white space above and below your signature instead of stretching it to fit.');
    }
    // A minimum above ~1 byte per pixel is hard to reach for a mostly white signature image.
    if (signature.minKB * 1024 > signature.w * signature.h) {
      tips.push(
        `A ${signature.minKB}KB minimum is high for a signature. Scan or photograph it in good light at full resolution; a tiny, heavily compressed source may not reach the minimum.`
      );
    }
  }

  const extras = exam.documents.filter((d) => d.type === 'thumbImpression' || d.type === 'declaration');
  if (extras.length > 0) {
    points.push(`${exam.name} also asks for: ${extras.map((d) => `${d.label} (${d.spec.w}×${d.spec.h}px, ${d.spec.minKB}–${d.spec.maxKB}KB)`).join(', ')}.`);
  }

  return { points, tips, sameSpecExams: findSameSpecExams(exam, allExams) };
}
