import specsData from './exam-specs-v2.json';

export interface DocumentSpec {
  w: number;
  h: number;
  minKB: number;
  maxKB: number;
  format?: string; // Format (JPG/PNG) - optional, defaults to JPG
}

export interface ExamDocument {
  type: 'photo' | 'signature' | 'thumbImpression' | 'declaration';
  label?: string;
  spec: DocumentSpec;
  notes?: string;
  dopOverlay?: boolean; // Date of Photo overlay
}

export interface Exam {
  id: string;
  name: string;
  category: 'Central' | 'Banking' | 'Police' | 'StatePSC' | 'Judiciary' | 'Academic' | 'Defence' | 'Other';
  documents: ExamDocument[];
  notes?: string;
}

// Transform exam-specs-v2.json into flattened Exam format
function transformExamSpecs(): Exam[] {
  const exams: Exam[] = [];
  const data = specsData as any;

  for (const rawExam of data.exams) {
    const documents: ExamDocument[] = [];

    // Map all possible document types
    if (rawExam.photo) {
      documents.push({
        type: 'photo',
        label: 'Photo',
        spec: rawExam.photo,
        dopOverlay: rawExam.id === 'tnpsc',
      });
    }

    if (rawExam.signature) {
      documents.push({
        type: 'signature',
        label: 'Signature',
        spec: rawExam.signature,
      });
    }

    if (rawExam.thumbImpression) {
      documents.push({
        type: 'thumbImpression',
        label: 'Thumb Impression',
        spec: rawExam.thumbImpression,
      });
    }

    if (rawExam.declaration) {
      documents.push({
        type: 'declaration',
        label: 'Declaration',
        spec: rawExam.declaration,
      });
    }

    const category = rawExam.category as 'Central' | 'Banking' | 'Police' | 'StatePSC' | 'Judiciary' | 'Academic' | 'Defence' | 'Other';

    exams.push({
      id: rawExam.id,
      name: rawExam.name,
      category,
      documents,
      notes: rawExam.notes,
    });
  }

  return exams;
}

const EXAMS = transformExamSpecs();

export function getExamById(id: string): Exam | undefined {
  return EXAMS.find((exam) => exam.id === id);
}

export function getExamsByCategory(category: string): Exam[] {
  return EXAMS.filter((exam) => exam.category === category);
}

export function getAllExams(): Exam[] {
  return EXAMS;
}

export function getExamCategories() {
  const data = specsData as any;
  return data.categories;
}

function normaliseSearchText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Type-ahead search over exam names and ids. Every word must match, in any order, and
 * spacing or punctuation is ignored, so "cgl ssc", "ssc-cgl" and "ssccgl" all find SSC CGL.
 * Exams whose name starts with the query are listed first.
 */
export function searchExams(query: string): Exam[] {
  const normalised = normaliseSearchText(query);
  if (!normalised) return EXAMS;
  const words = normalised.split(' ');
  const compactQuery = normalised.replace(/ /g, '');

  const matches = EXAMS.filter((exam) => {
    const haystack = normaliseSearchText(`${exam.name} ${exam.id}`);
    const compact = haystack.replace(/ /g, '');
    return words.every((word) => haystack.includes(word)) || compact.includes(compactQuery);
  });

  const startsWith = (exam: Exam) =>
    normaliseSearchText(exam.name).startsWith(normalised) || normaliseSearchText(exam.id).startsWith(normalised);
  return [...matches.filter(startsWith), ...matches.filter((exam) => !startsWith(exam))];
}

// For SSG: generate static params for all exams
export function getExamStaticParams() {
  return EXAMS.map((exam) => ({
    examId: exam.id,
  }));
}

export default EXAMS;
