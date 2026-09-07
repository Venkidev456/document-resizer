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
        dopOverlay: ['ssc-cgl', 'ssc-chsl', 'ssc-gd', 'ssc-mts', 'tnpsc', 'neet-ug'].includes(rawExam.id),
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

export function searchExams(query: string): Exam[] {
  const lowerQuery = query.toLowerCase();
  return EXAMS.filter(
    (exam) =>
      exam.name.toLowerCase().includes(lowerQuery) ||
      exam.id.toLowerCase().includes(lowerQuery)
  );
}

// For SSG: generate static params for all exams
export function getExamStaticParams() {
  return EXAMS.map((exam) => ({
    examId: exam.id,
  }));
}

export default EXAMS;
