import type { ReactNode } from 'react';

/**
 * Shown before a JPG output when some inputs have transparent areas. JPG can't store transparency,
 * so those areas are filled with white; this says so up front instead of surprising the user after download.
 */
export default function TransparencyNotice({
  count,
  total,
  alternative,
  fill = 'white',
  className = 'mt-4',
}: {
  /** Images with transparency that will become JPG. */
  count: number;
  total: number;
  /** How to keep the transparency instead, if there is a way in this tool or a sibling tool. */
  alternative?: ReactNode;
  /** What transparent areas become, e.g. "white" or "the border colour". */
  fill?: string;
  className?: string;
}) {
  if (count === 0) return null;
  const subject = total === 1 ? 'This image has' : count === 1 ? '1 image has' : `${count} images have`;
  return (
    <div
      role="note"
      data-testid="transparency-warning"
      className={`border-l-4 border-amber-500 bg-amber-50 p-3 text-sm leading-6 text-amber-900 ${className}`}
    >
      <p>
        {subject} transparent areas. JPG can’t store transparency, so they will be filled with {fill}.
      </p>
      {alternative && <p className="mt-1">{alternative}</p>}
    </div>
  );
}
