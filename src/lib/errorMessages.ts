// Plain-language reasons and fixes for processing failures. Keyed by the error types from
// `errorTypeOf` (analytics.ts) plus the target_too_large / target_too_small results.

export interface ErrorContext {
  /** Upper KB limit the user asked for. */
  maxKB?: number;
  /** Lower KB limit the user asked for. */
  minKB?: number;
  /** Requested output size in pixels. */
  width?: number;
  height?: number;
  /** What the user uploaded, for wording. */
  kind?: 'image' | 'pdf';
}

export interface ErrorExplanation {
  /** What went wrong, in plain words. */
  message: string;
  /** What the user can do about it. */
  fix: string;
  /** True when trying again with the same settings can work (memory, timeouts, unknown errors). */
  retryable: boolean;
}

export function explainError(reason: string, context: ErrorContext = {}): ErrorExplanation {
  const kind = context.kind ?? 'image';
  const size = context.width && context.height ? `${context.width} × ${context.height}px` : 'this size';

  switch (reason) {
    case 'target_too_large':
      return {
        message: context.maxKB
          ? `This photo can't get under ${context.maxKB}KB at ${size}.`
          : `This file can't get small enough at ${size}.`,
        fix: 'Raise the KB limit if your form allows it, use smaller pixel dimensions, or crop a plainer background.',
        retryable: false,
      };
    case 'target_too_small':
      return {
        message: context.minKB
          ? `This photo is too small to reach ${context.minKB}KB at ${size}.`
          : 'This file is smaller than the minimum size.',
        fix: 'Use larger pixel dimensions if your form allows it, or start from the original camera photo instead of a screenshot.',
        retryable: false,
      };
    case 'heic_decode_failed':
      return {
        message: "This browser can't open this HEIC photo.",
        fix: 'On iPhone, set Camera → Formats to "Most Compatible", or share the photo as JPG first. Then choose it again.',
        retryable: false,
      };
    case 'image_decode_failed':
      return {
        message: "This image couldn't be read. It may be damaged or in a format this browser can't open.",
        fix: 'Try a JPG or PNG copy of it, for example a fresh photo or a screenshot of the document.',
        retryable: false,
      };
    case 'out_of_memory':
    case 'canvas_unavailable':
      return {
        message: 'Your device ran out of memory while processing this file.',
        fix: 'Close other tabs or apps and tap Retry. If it fails again, use a smaller photo or fewer pages.',
        retryable: true,
      };
    case 'password_protected':
      return {
        message: 'This PDF is password protected.',
        fix: 'Open it in a PDF app, remove the password (or "print to PDF"), then choose the new copy.',
        retryable: false,
      };
    case 'invalid_pdf':
      return {
        message: "This PDF couldn't be read. It may be damaged or not a real PDF.",
        fix: 'Download or export the PDF again, then choose the new copy.',
        retryable: false,
      };
    case 'no_pages':
      return {
        message: 'This PDF has no pages to work with.',
        fix: 'Check that you chose the right file.',
        retryable: false,
      };
    case 'empty_file':
      return {
        message: 'This file is empty.',
        fix: kind === 'pdf' ? 'Download the PDF again and choose the new copy.' : 'Take or download the photo again and choose the new copy.',
        retryable: false,
      };
    case 'file_too_large':
      return {
        message: 'This file is too large to process here.',
        fix: kind === 'pdf' ? 'Split the PDF into smaller parts first.' : 'Use a smaller photo, or crop it in your gallery first.',
        retryable: false,
      };
    case 'timeout':
      return {
        message: 'Processing took too long and was stopped.',
        fix: 'Tap Retry. If it happens again, try a smaller file.',
        retryable: true,
      };
    default:
      return {
        message: kind === 'pdf' ? "This PDF couldn't be processed." : "This image couldn't be processed.",
        fix: kind === 'pdf'
          ? 'Tap Retry. If it fails again, download a fresh copy of the PDF.'
          : 'Tap Retry. If it fails again, try a JPG or PNG copy of it, or a smaller photo.',
        retryable: true,
      };
  }
}
