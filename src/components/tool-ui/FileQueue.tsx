'use client';

import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowDownToLine, ArrowUp, ArrowUpToLine, Trash2 } from 'lucide-react';

export interface QueueItem {
  id: string;
  name: string;
  detail: string;
  previewUrl?: string;
  icon?: ReactNode;
}

/** Reorderable file list (drag on desktop, arrow buttons everywhere). */
export default function FileQueue({
  items,
  onMove,
  onRemove,
  disabled = false,
  itemNoun = 'item',
  listLabel,
  listTestId = 'file-list',
  itemTestId = 'file-item',
}: {
  items: QueueItem[];
  onMove: (from: number, to: number) => void;
  onRemove: (id: string) => void;
  disabled?: boolean;
  itemNoun?: string;
  listLabel: string;
  listTestId?: string;
  itemTestId?: string;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  return (
    <ol className="space-y-2" data-testid={listTestId} aria-label={listLabel}>
      {items.map((item, index) => (
        <li
          key={item.id}
          data-testid={itemTestId}
          draggable={!disabled}
          onDragStart={() => setDragIndex(index)}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            if (dragIndex !== null) onMove(dragIndex, index);
            setDragIndex(null);
          }}
          className="flex flex-wrap items-center gap-x-3 gap-y-2 border border-gray-200 bg-gray-50 p-2 tablet:flex-nowrap"
        >
          <span className="w-6 text-center text-sm font-bold text-gray-500" aria-hidden="true">
            {index + 1}
          </span>
          {item.previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview
            <img
              src={item.previewUrl}
              alt={`${itemNoun} ${index + 1} preview`}
              className="h-12 w-12 flex-none border border-gray-200 bg-white object-contain tablet:h-14 tablet:w-14"
            />
          ) : (
            <span className="flex h-12 w-12 flex-none items-center justify-center border border-gray-200 bg-white tablet:h-14 tablet:w-14" aria-hidden="true">
              {item.icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
            <p className="text-xs text-gray-600">{item.detail}</p>
          </div>
          {/* Phones: the buttons get their own row so the file name keeps the full width. */}
          <div className="flex w-full flex-none justify-end gap-1 tablet:w-auto">
            {items.length > 2 && (
              <button
                type="button"
                onClick={() => onMove(index, 0)}
                disabled={index === 0 || disabled}
                aria-label={`Move ${itemNoun} ${index + 1} to the top`}
                className="flex h-11 w-11 items-center justify-center border border-gray-300 bg-white disabled:opacity-40"
              >
                <ArrowUpToLine size={16} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onMove(index, index - 1)}
              disabled={index === 0 || disabled}
              aria-label={`Move ${itemNoun} ${index + 1} up`}
              className="flex h-11 w-11 items-center justify-center border border-gray-300 bg-white disabled:opacity-40"
            >
              <ArrowUp size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onMove(index, index + 1)}
              disabled={index === items.length - 1 || disabled}
              aria-label={`Move ${itemNoun} ${index + 1} down`}
              className="flex h-11 w-11 items-center justify-center border border-gray-300 bg-white disabled:opacity-40"
            >
              <ArrowDown size={16} aria-hidden="true" />
            </button>
            {items.length > 2 && (
              <button
                type="button"
                onClick={() => onMove(index, items.length - 1)}
                disabled={index === items.length - 1 || disabled}
                aria-label={`Move ${itemNoun} ${index + 1} to the bottom`}
                className="flex h-11 w-11 items-center justify-center border border-gray-300 bg-white disabled:opacity-40"
              >
                <ArrowDownToLine size={16} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              disabled={disabled}
              aria-label={`Remove ${itemNoun} ${index + 1}`}
              className="flex h-11 w-11 items-center justify-center border border-gray-300 bg-white text-red-700 disabled:opacity-40"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Returns a new array with one element moved; unchanged copy when the move is out of range. */
export function moveInArray<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
