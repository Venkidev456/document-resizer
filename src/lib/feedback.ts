export const FEEDBACK_NOTE_MAX = 100;

/**
 * Removes things that look like personal data before a feedback note is sent to analytics:
 * email addresses, long numbers (phone, roll or application numbers) and URLs.
 * GA4 text parameters are capped at 100 characters.
 */
export function scrubFeedbackNote(note: string): string {
  return note
    .replace(/\S+@\S+/g, '[removed]')
    .replace(/https?:\/\/\S+|www\.\S+/gi, '[removed]')
    .replace(/\+?\d[\d\s-]{3,}\d/g, (match) => (match.replace(/\D/g, '').length >= 5 ? '[removed]' : match))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, FEEDBACK_NOTE_MAX);
}
