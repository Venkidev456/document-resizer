import React, { useEffect, useRef } from "react";

export function getNormalizedCropArea({ naturalSize, width, height, pan, zoom }) {
  if (!naturalSize.w || !naturalSize.h) return null;
  const cover = Math.max(width / naturalSize.w, height / naturalSize.h);
  const scale = cover * zoom;
  const displayedWidth = naturalSize.w * scale;
  const displayedHeight = naturalSize.h * scale;
  const displayedX = (width - displayedWidth) / 2 + pan.x;
  const displayedY = (height - displayedHeight) / 2 + pan.y;
  const cropWidth = width / scale;
  const cropHeight = height / scale;

  return {
    x: Math.max(0, Math.min(naturalSize.w - cropWidth, (0 - displayedX) / scale)),
    y: Math.max(0, Math.min(naturalSize.h - cropHeight, (0 - displayedY) / scale)),
    width: cropWidth,
    height: cropHeight,
  };
}

export default function ImageCropper({
  src,
  naturalSize,
  width,
  height,
  targetWidth,
  targetHeight,
  pan,
  zoom,
  rotation,
  onLoad,
  onPanChange,
  onZoomChange,
  onReset,
  onRotate,
  onChange,
}) {
  const pointersRef = useRef(new Map());
  const gestureRef = useRef(null);

  function coverScale() {
    if (!naturalSize.w || !naturalSize.h) return 1;
    return Math.max(width / naturalSize.w, height / naturalSize.h);
  }

  function clamp(nextPan, nextZoom = zoom) {
    if (!naturalSize.w || !naturalSize.h) return nextPan;
    const scale = coverScale() * nextZoom;
    const maxX = Math.max(0, (naturalSize.w * scale - width) / 2);
    const maxY = Math.max(0, (naturalSize.h * scale - height) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, nextPan.x)),
      y: Math.min(maxY, Math.max(-maxY, nextPan.y)),
    };
  }

  function distance(first, second) {
    return Math.hypot(first.x - second.x, first.y - second.y);
  }

  function center(first, second) {
    return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
  }

  function handlePointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const pointers = [...pointersRef.current.values()];
    if (pointers.length === 1) {
      gestureRef.current = { type: "pan", start: pointers[0], pan };
    } else if (pointers.length === 2) {
      gestureRef.current = {
        type: "pinch",
        distance: distance(pointers[0], pointers[1]),
        center: center(pointers[0], pointers[1]),
        zoom,
        pan,
      };
    }
  }

  function handlePointerMove(event) {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const pointers = [...pointersRef.current.values()];
    const gesture = gestureRef.current;
    if (!gesture) return;

    if (pointers.length >= 2 && gesture.type === "pinch") {
      const nextDistance = distance(pointers[0], pointers[1]);
      const nextCenter = center(pointers[0], pointers[1]);
      const nextZoom = Math.min(3, Math.max(1, gesture.zoom * (nextDistance / gesture.distance)));
      const centerDelta = { x: nextCenter.x - gesture.center.x, y: nextCenter.y - gesture.center.y };
      onZoomChange(nextZoom);
      onPanChange(clamp({ x: gesture.pan.x + centerDelta.x, y: gesture.pan.y + centerDelta.y }, nextZoom));
      return;
    }

    if (pointers.length === 1 && gesture.type === "pan") {
      onPanChange(clamp({
        x: gesture.pan.x + event.clientX - gesture.start.x,
        y: gesture.pan.y + event.clientY - gesture.start.y,
      }));
    }
  }

  function handlePointerUp(event) {
    pointersRef.current.delete(event.pointerId);
    const pointers = [...pointersRef.current.values()];
    if (pointers.length === 0) gestureRef.current = null;
    else if (pointers.length === 1) {
      gestureRef.current = { type: "pan", start: pointers[0], pan };
    }
  }

  const scale = coverScale() * zoom;

  useEffect(() => {
    const cropArea = getNormalizedCropArea({ naturalSize, width, height, pan, zoom });
    if (cropArea && onChange) onChange(cropArea);
  }, [naturalSize, width, height, pan, zoom, onChange]);

  return (
    <div className="cropper-workspace">
      <div
        data-testid="crop-canvas"
        className="cropper-frame"
        style={{ width, aspectRatio: `${width} / ${height}` }}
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
            width: naturalSize.w ? naturalSize.w * scale : "auto",
            height: naturalSize.h ? naturalSize.h * scale : "auto",
            transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px)`,
            rotate: `${rotation}deg`,
          }}
        />
        <div className="cropper-grid" aria-hidden="true">
          <span /><span /><span /><span />
        </div>
        <div className="cropper-corners" aria-hidden="true" />
      </div>
      <div className="crop-dimensions" aria-label="Image dimensions">
        <span>Original {naturalSize.w || "-"} × {naturalSize.h || "-"} px</span>
        <span>Output {targetWidth} × {targetHeight} px</span>
      </div>
      <div className="cropper-controls">
        <label htmlFor="zoom-control">Zoom</label>
        <input
          id="zoom-control"
          type="range"
          min="1"
          max="3"
          step="0.01"
          value={zoom}
          onChange={(event) => onZoomChange(Number(event.target.value))}
          aria-label="Zoom document preview"
        />
        <output>{Math.round(zoom * 100)}%</output>
        <button type="button" data-testid="reset-button" onClick={onReset} aria-label="Reset image position, zoom, and rotation">Reset</button>
        <button type="button" onClick={onRotate} aria-label="Rotate image 90 degrees">
          <span aria-hidden="true">↻</span> Rotate
        </button>
      </div>
    </div>
  );
}