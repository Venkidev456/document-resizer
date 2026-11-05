// Plain-language warning when a PDF size target leaves very little room per page. Below roughly
// 25KB per page, pages that must be turned into images lose fine print; below ~12KB they are often unreadable.

const HARD_KB_PER_PAGE = 12;
const SOFT_KB_PER_PAGE = 25;

export type LegibilityLevel = 'ok' | 'caution' | 'risky';

export interface LegibilityCheck {
  level: LegibilityLevel;
  kbPerPage: number;
  message: string;
}

export function pdfLegibilityCheck({
  targetKB,
  pageCount,
  fileBytes,
}: {
  targetKB: number;
  pageCount: number;
  fileBytes: number;
}): LegibilityCheck {
  const kbPerPage = pageCount > 0 ? targetKB / pageCount : targetKB;
  const rounded = kbPerPage >= 10 ? Math.round(kbPerPage) : Math.round(kbPerPage * 10) / 10;
  // Already under the target: nothing will be compressed, so nothing can get blurry.
  if (pageCount <= 0 || targetKB <= 0 || fileBytes <= targetKB * 1024 || kbPerPage >= SOFT_KB_PER_PAGE) {
    return { level: 'ok', kbPerPage, message: '' };
  }
  const pages = `${pageCount} page${pageCount === 1 ? '' : 's'}`;
  if (kbPerPage < HARD_KB_PER_PAGE) {
    return {
      level: 'risky',
      kbPerPage,
      message: `${targetKB}KB for ${pages} is about ${rounded}KB per page. If pages have to be turned into images to fit, text will likely be hard to read. Choose a larger target, or split the PDF and upload the pages you need.`,
    };
  }
  return {
    level: 'caution',
    kbPerPage,
    message: `${targetKB}KB for ${pages} is about ${rounded}KB per page. Small print may blur if pages have to be turned into images. Check the preview after compressing.`,
  };
}
