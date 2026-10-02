import verificationData from './spec-verification.json';

// Tracks which exam presets a person has checked against the official notification.
// See the `howToUse` note in spec-verification.json.

export type VerificationStatus = 'verified' | 'unverified';

export interface SpecVerification {
  status: VerificationStatus;
  checkedOn?: string;
  checkedBy?: string;
  sourceUrl?: string;
  /** The official requirement in plain words, shown on verified exam pages. */
  officialSummary?: string;
  /** Common reasons this exam's uploads are rejected, drawn from the same official source. */
  rejectionRisks?: string[];
}

export const SPEC_VERIFICATION: Record<string, SpecVerification> = verificationData.exams as Record<
  string,
  SpecVerification
>;

export function getSpecVerification(examId: string): SpecVerification {
  return SPEC_VERIFICATION[examId] ?? { status: 'unverified' };
}

export function isSpecVerified(examId: string): boolean {
  const record = SPEC_VERIFICATION[examId];
  return record?.status === 'verified' && Boolean(record.sourceUrl);
}

export function getVerifiedExamIds(): string[] {
  return Object.keys(SPEC_VERIFICATION).filter(isSpecVerified);
}
