'use client';

import { AlertTriangle, Ban, Check, Contrast, Glasses, ScanFace, Square, Sun } from 'lucide-react';
import type { CropArea } from './ImageCropper';
import { getFaceGuides } from '@/processing/passportPhoto';

// Presentational pieces for the passport photo maker: face guides, step indicator, tips, previews and checklist.

/** Crown, eye and chin lines plus a face oval, drawn over the crop frame. Purely visual. */
export function FaceGuideOverlay({ width, height, showLegend = true }: { width: number; height: number; showLegend?: boolean }) {
  const g = getFaceGuides(width, height);
  const lines = [
    { y: g.crownY, label: 'crown' },
    { y: g.eyeY, label: 'eyes' },
    { y: g.chinY, label: 'chin' },
  ];
  return (
    <svg
      data-testid="face-guides"
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <ellipse cx={g.oval.cx} cy={g.oval.cy} rx={g.oval.rx} ry={g.oval.ry} fill="none" stroke="#A6321D" strokeOpacity={0.6} strokeWidth={2} />
      {lines.map((line) => (
        <g key={line.label}>
          <line x1={0} y1={line.y} x2={width} y2={line.y} stroke="#16213E" strokeOpacity={0.35} strokeWidth={3} />
          <line x1={0} y1={line.y} x2={width} y2={line.y} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={1.5} strokeDasharray="6 4" />
          {showLegend && (
            <text x={width - 4} y={line.y - 4} textAnchor="end" fontSize={11} fontWeight={600} fill="#FFFFFF" stroke="#16213E" strokeWidth={2.5} paintOrder="stroke">
              {line.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export const STEPS = ['Size', 'Photo', 'Position', 'Download'] as const;

/** "Step 2 of 4" indicator. Finished steps are buttons that jump back to that part of the tool. */
export function StepIndicator({ current, onGo }: { current: number; onGo: (step: number) => void }) {
  return (
    <div className="border-b border-gray-200 bg-white px-4 py-3 sm:px-6" data-testid="step-indicator">
      <p className="sr-only" aria-live="polite">Step {current + 1} of {STEPS.length}: {STEPS[current]}</p>
      <ol className="flex items-center justify-between gap-1 text-xs font-semibold sm:justify-start sm:gap-6" aria-label="Progress">
        {STEPS.map((label, index) => {
          const done = index < current;
          const active = index === current;
          const dot = (
            <span
              className={`flex h-6 w-6 flex-none items-center justify-center rounded-full border text-[11px] ${
                done ? 'border-[#16213E] bg-[#16213E] text-white' : active ? 'border-[#A6321D] bg-[#A6321D] text-white' : 'border-gray-300 bg-white text-gray-500'
              }`}
              aria-hidden="true"
            >
              {done ? <Check size={13} /> : index + 1}
            </span>
          );
          return (
            <li key={label} aria-current={active ? 'step' : undefined}>
              {done ? (
                <button
                  type="button"
                  onClick={() => onGo(index)}
                  className="flex min-h-11 items-center gap-2 px-1 text-gray-800 underline-offset-2 hover:underline"
                  aria-label={`${label} (done) — go back`}
                >
                  {dot}
                  <span>{label}</span>
                </button>
              ) : (
                <span className={`flex min-h-11 items-center gap-2 px-1 ${active ? 'text-gray-900' : 'text-gray-500'}`}>
                  {dot}
                  <span>{label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const TIPS = [
  { Icon: Square, text: 'Plain white or light background' },
  { Icon: ScanFace, text: 'Face the camera, head straight' },
  { Icon: Sun, text: 'Even daylight, no shadows on face or wall' },
  { Icon: Glasses, text: 'No glasses glare (remove them if you can)' },
  { Icon: Contrast, text: 'Normal camera mode — no portrait blur or HDR' },
  { Icon: Ban, text: 'No filters or beauty effects' },
];

export function PhotoTips() {
  return (
    <div className="mt-4 border border-gray-200 bg-white p-4" data-testid="photo-tips">
      <h3 className="text-sm font-bold text-gray-900">Before you take the photo</h3>
      <ul className="mt-3 grid gap-2 text-sm text-gray-700 sm:grid-cols-2">
        {TIPS.map(({ Icon, text }) => (
          <li key={text} className="flex items-start gap-2">
            <Icon size={18} className="mt-0.5 flex-none text-[#16213E]" aria-hidden="true" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Small live preview of exactly what will be exported, built from the current crop with CSS only. */
export function CropPreview({
  src,
  naturalSize,
  crop,
  rotation,
  brightness,
  width,
  height,
}: {
  src: string;
  naturalSize: { w: number; h: number };
  crop: CropArea;
  rotation: number;
  brightness: number;
  width: number;
  height: number;
}) {
  const scale = width / crop.width;
  return (
    <figure className="flex flex-col items-center" data-testid="crop-preview">
      <div className="relative overflow-hidden border border-gray-300 bg-white" style={{ width, height }}>
        <div className="absolute inset-0" style={{ transform: `rotate(${rotation}deg)` }}>
          <img
            src={src}
            alt=""
            draggable={false}
            className="absolute max-w-none"
            style={{
              width: naturalSize.w * scale,
              height: naturalSize.h * scale,
              left: -crop.x * scale,
              top: -crop.y * scale,
              filter: `brightness(${100 + brightness}%)`,
            }}
          />
        </div>
      </div>
      <figcaption className="mt-1 text-xs text-gray-600">Preview</figcaption>
    </figure>
  );
}

/** Scaled drawing of the print sheet so people can see the copies and cut guides before downloading. */
export function SheetPreview({
  sheetWidth,
  sheetHeight,
  photoWidth,
  photoHeight,
  positions,
  cutLines,
  label,
}: {
  sheetWidth: number;
  sheetHeight: number;
  photoWidth: number;
  photoHeight: number;
  positions: { x: number; y: number }[];
  cutLines: boolean;
  label: string;
}) {
  return (
    <svg
      data-testid="sheet-preview"
      viewBox={`0 0 ${sheetWidth} ${sheetHeight}`}
      className="mx-auto mt-3 block h-40 w-auto border border-gray-300 bg-white"
      role="img"
      aria-label={`Print sheet preview: ${positions.length} photos on ${label}`}
    >
      {positions.map((pos, index) => (
        <rect
          key={index}
          x={pos.x}
          y={pos.y}
          width={photoWidth}
          height={photoHeight}
          fill="#D9DEE8"
          stroke={cutLines ? '#888888' : 'none'}
          strokeWidth={Math.max(2, sheetWidth / 300)}
        />
      ))}
    </svg>
  );
}

export interface ChecklistItem {
  label: string;
  ok: boolean | null;
  detail: string;
}

/** Measured hints about the result. Never says "accepted" — forms have rules the browser can't check. */
export function PassportChecklist({ items }: { items: ChecklistItem[] }) {
  return (
    <div className="mt-5 border border-gray-200 bg-gray-50 p-4" data-testid="passport-checklist">
      <h3 className="text-sm font-bold text-gray-900">Photo check</h3>
      <p className="mt-1 text-xs text-gray-600">Guidance only. Always check your form&apos;s rules.</p>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.label} className="flex items-start gap-2">
            {item.ok ? (
              <Check size={18} className="mt-0.5 flex-none text-green-700" aria-hidden="true" />
            ) : (
              <AlertTriangle size={18} className="mt-0.5 flex-none text-amber-700" aria-hidden="true" />
            )}
            <span>
              <span className="font-semibold">{item.label}: </span>
              <span className={item.ok ? 'text-green-800' : 'text-amber-800'}>
                {item.ok ? 'Looks good' : item.ok === null ? 'Check yourself' : 'Check this'}
              </span>
              <span className="block text-xs text-gray-600">{item.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
