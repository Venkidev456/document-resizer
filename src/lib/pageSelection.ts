/**
 * Parses a page selection such as "1-3, 5, 8-" into sorted, unique 1-based page numbers.
 * Returns an error message instead when the input is invalid or out of range.
 */
export function parsePageSelection(input: string, pageCount: number): number[] | { error: string } {
  const trimmed = input.trim();
  if (trimmed === '') return { error: 'Enter the pages you want, for example 1-3, 5.' };

  const pages = new Set<number>();
  for (const part of trimmed.split(',')) {
    // Phones often auto-correct "1-3" to an en or em dash.
    const token = part.trim().replace(/[\u2012-\u2015\u2212]/g, '-');
    if (token === '') continue;
    const match = /^(\d+)?\s*(-)?\s*(\d+)?$/.exec(token);
    // "1 3" without a comma or dash would otherwise quietly become just page 1.
    if (!match || (!match[1] && !match[3]) || (match[1] && match[3] && !match[2])) return { error: `“${token}” is not a page or range.` };

    const start = match[1] ? Number(match[1]) : 1;
    const end = match[2] ? (match[3] ? Number(match[3]) : pageCount) : start;
    if (start < 1 || end < 1) return { error: 'Page numbers start at 1.' };
    if (start > end) return { error: `“${token}” goes backwards. Write it as ${end}-${start}.` };
    if (end > pageCount) return { error: `This PDF has ${pageCount} page${pageCount === 1 ? '' : 's'}; “${token}” is out of range.` };
    for (let page = start; page <= end; page += 1) pages.add(page);
  }

  if (pages.size === 0) return { error: 'Enter the pages you want, for example 1-3, 5.' };
  return [...pages].sort((a, b) => a - b);
}
