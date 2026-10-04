// pdf-lib job definitions shared by pdf-lib.worker.ts and the main-thread fallback in pdfLibRunner.ts.
import {
  assembleMerge,
  assembleOrganize,
  assemblePageNumbers,
  assembleSplit,
  type AssembleInput,
  type OrganizePage,
  type PageNumberOptions,
} from './pdfAssemble';

export type PdfLibJob =
  | { type: 'merge'; inputs: AssembleInput[] }
  | { type: 'split'; bytes: Uint8Array; name: string; groups: number[][] }
  | { type: 'organize'; bytes: Uint8Array; name: string; pages: OrganizePage[] }
  | { type: 'numbers'; bytes: Uint8Array; name: string; options: PageNumberOptions };

/** Runs a job in the current thread; shared by the worker and the main-thread fallback. */
export async function executePdfLibJob(
  job: PdfLibJob,
  onStep?: (done: number, total: number) => void
): Promise<Uint8Array[]> {
  switch (job.type) {
    case 'merge':
      return [await assembleMerge(job.inputs, onStep)];
    case 'split':
      return assembleSplit(job.bytes, job.name, job.groups, onStep);
    case 'organize':
      return [await assembleOrganize(job.bytes, job.name, job.pages, onStep)];
    case 'numbers':
      return [await assemblePageNumbers(job.bytes, job.name, job.options, onStep)];
  }
}
