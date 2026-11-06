'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ImageCropperProps {
  src: string;
  naturalSize: { w: number; h: number };
  width: number;
  height: number;
  targetWidth: number;
  targetHeight: number;
  pan: { x: number; y: number };
  zoom: number;
  rotation: number;
  /** Shows the photo flipped left to right. */
  mirrored?: boolean;
  brightness?: number;
  contrast?: number;
  onLoad?: () => void;
  onPanChange?: (pan: { x: number; y: number }) => void;
  onZoomChange?: (zoom: number) => void;
  onReset?: () => void;
  onRotate?: () => void;
  /** When set, a Mirror button is shown. */
  onMirror?: () => void;
  onChange?: (crop: CropArea) => void;
}

export function getNormalizedCropArea({
  naturalSize,
  width,
  height,
  pan,
  zoom,
}: {
  naturalSize: { w: number; h: number };
  width: number;
  height: number;
  pan: { x: number; y: number };
  zoom: number;
}): CropArea | null {
  if (!naturalSize.w || !naturalSize.h) return null;
  const scale = Math.max(width / naturalSize.w, height / naturalSize.h) * zoom;
  const cropWidth = width / scale;
  const cropHeight = height / scale;
  const displayedX = (width - naturalSize.w * scale) / 2 + pan.x;
  const displayedY = (height - naturalSize.h * scale) / 2 + pan.y;
  return {
    x: Math.max(0, Math.min(naturalSize.w - cropWidth, -displayedX / scale)),
    y: Math.max(0, Math.min(naturalSize.h - cropHeight, -displayedY / scale)),
    width: cropWidth,
    height: cropHeight,
  };
}

export function clampCropPan({
  naturalSize,
  width,
  height,
  pan,
  zoom,
}: {
  naturalSize: { w: number; h: number };
  width: number;
  height: number;
  pan: { x: number; y: number };
  zoom: number;
}): { x: number; y: number } {
  if (!naturalSize.w || !naturalSize.h) return pan;
  const scale = Math.max(width / naturalSize.w, height / naturalSize.h) * zoom;
  const maxX = Math.max(0, (naturalSize.w * scale - width) / 2);
  const maxY = Math.max(0, (naturalSize.h * scale - height) / 2);
  const x = Math.min(maxX, Math.max(-maxX, pan.x));
  const y = Math.min(maxY, Math.max(-maxY, pan.y));
  return { x: x || 0, y: y || 0 };
}

export function getPinchTransform({
  first,
  second,
  startDistance,
  startCenter,
  startZoom,
  startPan,
}: {
  first: { x: number; y: number };
  second: { x: number; y: number };
  startDistance: number;
  startCenter: { x: number; y: number };
  startZoom: number;
  startPan: { x: number; y: number };
}): { zoom: number; pan: { x: number; y: number } } {
  const distance = Math.hypot(first.x - second.x, first.y - second.y);
  const center = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
  return {
    zoom: Math.min(3, Math.max(1, startZoom * (distance / startDistance))),
    pan: {
      x: startPan.x + center.x - startCenter.x,
      y: startPan.y + center.y - startCenter.y,
    },
  };
}

const ImageCropper = React.forwardRef<HTMLDivElement, ImageCropperProps>(
  (
    {
      src,
      naturalSize,
      width,
      height,
      targetWidth,
      targetHeight,
      pan,
      zoom,
      rotation,
      mirrored = false,
      brightness = 0,
      contrast = 0,
      onLoad,
      onPanChange,
      onZoomChange,
      onReset,
      onRotate,
      onMirror,
      onChange,
    },
    ref
  ) => {
    const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
    const gestureRef = useRef<{
      type: 'pan' | 'pinch';
      start?: { x: number; y: number };
      pan?: { x: number; y: number };
      distance?: number;
      center?: { x: number; y: number };
      zoom?: number;
    } | null>(null);

    const clamp = (
      nextPan: { x: number; y: number },
      nextZoom: number = zoom
    ): { x: number; y: number } =>
      clampCropPan({ naturalSize, width, height, pan: nextPan, zoom: nextZoom });

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      pointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      const values = [...pointersRef.current.values()];
      if (values.length === 1) {
        gestureRef.current = { type: 'pan', start: values[0], pan };
      } else if (values.length === 2) {
        gestureRef.current = {
          type: 'pinch',
          distance: Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y),
          center: {
            x: (values[0].x + values[1].x) / 2,
            y: (values[0].y + values[1].y) / 2,
          },
          zoom,
          pan,
        };
      }
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      if (!pointersRef.current.has(event.pointerId)) return;

      pointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      const values = [...pointersRef.current.values()];
      const current = gestureRef.current;

      if (!current) return;

      if (values.length >= 2 && current.type === 'pinch' && current.distance && current.center && current.zoom && current.pan) {
        const transform = getPinchTransform({
          first: values[0],
          second: values[1],
          startDistance: current.distance,
          startCenter: current.center,
          startZoom: current.zoom,
          startPan: current.pan,
        });
        onZoomChange?.(transform.zoom);
        onPanChange?.(clamp(transform.pan, transform.zoom));
      } else if (values.length === 1 && current.type === 'pan' && current.start && current.pan) {
        onPanChange?.(
          clamp({
            x: current.pan.x + event.clientX - current.start.x,
            y: current.pan.y + event.clientY - current.start.y,
          })
        );
      }
    };

    const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
      pointersRef.current.delete(event.pointerId);
      const values = [...pointersRef.current.values()];
      if (values.length === 1) {
        gestureRef.current = { type: 'pan', start: values[0], pan };
      } else {
        gestureRef.current = null;
      }
    };

    const scale =
      Math.max(
        width / (naturalSize.w || 1),
        height / (naturalSize.h || 1)
      ) * zoom;

    useEffect(() => {
      const crop = getNormalizedCropArea({ naturalSize, width, height, pan, zoom });
      if (crop && onChange) onChange(crop);
    }, [naturalSize, width, height, pan, zoom, onChange]);

    return (
      <div ref={ref} className="space-y-4">
        {/* Crop Canvas */}
        <div
          data-testid="crop-canvas"
          className="cropper-frame relative overflow-hidden rounded-lg border border-gray-300 bg-gray-100"
          style={{
            width: `${width}px`,
            maxWidth: '100%',
            aspectRatio: `${width} / ${height}`,
            touchAction: 'none',
            userSelect: 'none',
            WebkitUserSelect: 'none',
            cursor: 'grab',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onLostPointerCapture={handlePointerUp}
        >
          <img
            src={src}
            onLoad={onLoad}
            alt="Source document preview"
            draggable={false}
            style={{
              width: naturalSize.w ? naturalSize.w * scale : 'auto',
              height: naturalSize.h ? naturalSize.h * scale : 'auto',
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px) rotate(${rotation}deg)${mirrored ? ' scaleX(-1)' : ''}`,
              filter: `brightness(${100 + (brightness || 0)}%) contrast(${100 + (contrast || 0)}%)`,
              touchAction: 'none',
              pointerEvents: 'none',
            }}
          />
          {/* Crop Grid */}
          <svg
            className="cropper-grid absolute inset-0 pointer-events-none"
            width={width}
            height={height}
            aria-hidden="true"
          >
            <line x1={width / 3} y1={0} x2={width / 3} y2={height} stroke="rgba(255,255,255,0.5)" strokeWidth={1} />
            <line x1={(width * 2) / 3} y1={0} x2={(width * 2) / 3} y2={height} stroke="rgba(255,255,255,0.5)" strokeWidth={1} />
            <line x1={0} y1={height / 3} x2={width} y2={height / 3} stroke="rgba(255,255,255,0.5)" strokeWidth={1} />
            <line x1={0} y1={(height * 2) / 3} x2={width} y2={(height * 2) / 3} stroke="rgba(255,255,255,0.5)" strokeWidth={1} />
          </svg>
        </div>

        {/* Dimensions Info */}
        <div className="bg-gray-50 rounded-lg p-3 text-xs font-mono text-gray-700 space-y-1">
          <div>Original: {naturalSize.w || '-'} × {naturalSize.h || '-'} px</div>
          <div>Output: {targetWidth} × {targetHeight} px</div>
        </div>

        {/* Crop Controls */}
        <div className="space-y-2">
          <div>
            <label htmlFor="zoom-control" className="text-sm font-medium">
              Zoom: {Math.round(zoom * 100)}%
            </label>
            <input
              id="zoom-control"
              type="range"
              min="1"
              max="3"
              step="0.01"
              value={zoom}
              onChange={(event) => onZoomChange?.(Number(event.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              data-testid="reset-button"
              onClick={onReset}
              className="min-h-11 flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-50 transition"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={onRotate}
              className="min-h-11 flex-1 px-3 py-2 bg-gray-100 rounded-lg text-sm font-semibold hover:bg-gray-200 transition"
            >
              ↻ Rotate
            </button>
            {onMirror && (
              <button
                type="button"
                data-testid="mirror-button"
                onClick={onMirror}
                aria-pressed={mirrored}
                title="Flip left to right, e.g. to undo a mirrored selfie-camera photo"
                className={`min-h-11 flex-1 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                  mirrored ? 'bg-blue-700 text-white hover:bg-blue-800' : 'bg-gray-100 hover:bg-gray-200'
                }`}
              >
                ⇋ Mirror
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
);

ImageCropper.displayName = 'ImageCropper';

export default ImageCropper;
