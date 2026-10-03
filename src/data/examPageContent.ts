// Hand-written page copy for exam pages that follow the exam page model (SEO plan T2):
// a query-matching H1, and a short answer table at the top with a "Last verified" date.
// Add an exam here only after its preset is verified in spec-verification.json, and take every
// value in `quickAnswer` from that official source. Write original text; never copy competitor tables.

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
  /** <title>, at most 65 characters. */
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
    title: 'SSC Selection Post Photo & Signature Size 2026 | KbSnap',
    description:
      'SSC Selection Post: photo is taken live in the form; signature is a 10–20KB JPEG, about 6 × 2 cm. Resize it to the exact limit in your browser. Free, no upload.',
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
};

export function getExamPageContent(examId: string): ExamPageContent | undefined {
  return EXAM_PAGE_CONTENT[examId];
}
