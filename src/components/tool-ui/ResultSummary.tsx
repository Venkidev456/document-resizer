import { formatBytes, percentSaved } from '@/lib/download';

export interface SummaryItem {
  originalSize: number;
  outputSize: number;
}

/** Totals row shown above batch results: files, before → after, and % saved. */
export default function ResultSummary({ items, label = 'file' }: { items: SummaryItem[]; label?: string }) {
  if (items.length === 0) return null;
  const before = items.reduce((sum, item) => sum + item.originalSize, 0);
  const after = items.reduce((sum, item) => sum + item.outputSize, 0);
  const saved = percentSaved(before, after);

  return (
    <div
      data-testid="result-summary"
      className="grid grid-cols-3 gap-2 border border-green-200 bg-green-50 p-4 text-center"
      role="status"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-600">
          {items.length} {label}
          {items.length === 1 ? '' : 's'}
        </p>
        <p className="mt-1 text-lg font-bold text-gray-900">{formatBytes(before)}</p>
        <p className="text-xs text-gray-600">before</p>
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-600">Now</p>
        <p className="mt-1 text-lg font-bold text-gray-900">{formatBytes(after)}</p>
        <p className="text-xs text-gray-600">after</p>
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-600">Saved</p>
        <p className={`mt-1 text-lg font-bold ${saved > 0 ? 'text-green-700' : 'text-gray-700'}`}>
          {saved > 0 ? `${saved}%` : '0%'}
        </p>
        <p className="text-xs text-gray-600">{saved > 0 ? formatBytes(before - after) : 'already small'}</p>
      </div>
    </div>
  );
}
