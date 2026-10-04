'use client';

import { useState } from 'react';
import { MergeInputError, readMergeFile } from '@/processing/pdfMerge';

export interface SinglePdf {
  file: File;
  name: string;
  size: number;
  bytes: Uint8Array;
  pageCount: number;
}

/** Reads and validates one PDF (size, corruption, passwords) for the single-PDF pdf-lib tools. */
export function useSinglePdf(onLoaded?: (pdf: SinglePdf) => void) {
  const [source, setSource] = useState<SinglePdf | null>(null);
  const [error, setError] = useState('');
  const [isReading, setIsReading] = useState(false);

  async function load(file: File | null, action: string) {
    if (!file) return;
    setError('');
    setIsReading(true);
    try {
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        throw new MergeInputError(`${file.name} is not a PDF. Choose a PDF file to ${action}.`);
      }
      const item = await readMergeFile(file);
      if (item.type !== 'pdf') throw new MergeInputError(`${file.name} is an image. Choose a PDF file to ${action}.`);
      const pdf = { file, name: item.name, size: item.size, bytes: item.bytes, pageCount: item.pageCount };
      setSource(pdf);
      onLoaded?.(pdf);
    } catch (caught) {
      setSource(null);
      setError(caught instanceof MergeInputError ? caught.message : `${file.name} could not be read.`);
    } finally {
      setIsReading(false);
    }
  }

  return { source, error, isReading, load, clear: () => (setSource(null), setError('')), setError };
}
