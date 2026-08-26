import React, { useEffect, useRef } from "react";

export function getNormalizedCropArea({ naturalSize, width, height, pan, zoom }) {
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

export function clampCropPan({ naturalSize, width, height, pan, zoom }) {
  if (!naturalSize.w || !naturalSize.h) return pan;
  const scale = Math.max(width / naturalSize.w, height / naturalSize.h) * zoom;
  const maxX = Math.max(0, (naturalSize.w * scale - width) / 2);
  const maxY = Math.max(0, (naturalSize.h * scale - height) / 2);
  const x = Math.min(maxX, Math.max(-maxX, pan.x));
  const y = Math.min(maxY, Math.max(-maxY, pan.y));
  return { x: x || 0, y: y || 0 };
}

export function getPinchTransform({ first, second, startDistance, startCenter, startZoom, startPan }) {
  const distance = Math.hypot(first.x - second.x, first.y - second.y);
  const center = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
  return {
    zoom: Math.min(3, Math.max(1, startZoom * distance / startDistance)),
    pan: { x: startPan.x + center.x - startCenter.x, y: startPan.y + center.y - startCenter.y },
  };
}

export default function ImageCropper({ src, naturalSize, width, height, targetWidth, targetHeight, pan, zoom, rotation, onLoad, onPanChange, onZoomChange, onReset, onRotate, onChange }) {
  const pointers = useRef(new Map());
  const gesture = useRef(null);
  const clamp = (nextPan, nextZoom = zoom) => clampCropPan({ naturalSize, width, height, pan: nextPan, zoom: nextZoom });

  function pointerDown(event) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const values = [...pointers.current.values()];
    if (values.length === 1) gesture.current = { type: "pan", start: values[0], pan };
    if (values.length === 2) gesture.current = { type: "pinch", distance: Math.hypot(values[0].x - values[1].x, values[0].y - values[1].y), center: { x: (values[0].x + values[1].x) / 2, y: (values[0].y + values[1].y) / 2 }, zoom, pan };
  }

  function pointerMove(event) {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const values = [...pointers.current.values()];
    const current = gesture.current;
    if (!current) return;
    if (values.length >= 2 && current.type === "pinch") {
      const transform = getPinchTransform({ first: values[0], second: values[1], startDistance: current.distance, startCenter: current.center, startZoom: current.zoom, startPan: current.pan });
      onZoomChange(transform.zoom);
      onPanChange(clamp(transform.pan, transform.zoom));
    } else if (values.length === 1 && current.type === "pan") {
      onPanChange(clamp({ x: current.pan.x + event.clientX - current.start.x, y: current.pan.y + event.clientY - current.start.y }));
    }
  }

  function pointerUp(event) {
    pointers.current.delete(event.pointerId);
    const values = [...pointers.current.values()];
    gesture.current = values.length === 1 ? { type: "pan", start: values[0], pan } : null;
  }

  const scale = Math.max(width / naturalSize.w || 1, height / naturalSize.h || 1) * zoom;
  useEffect(() => {
    const crop = getNormalizedCropArea({ naturalSize, width, height, pan, zoom });
    if (crop && onChange) onChange(crop);
  }, [naturalSize, width, height, pan, zoom, onChange]);

  return (
    <div className="cropper-workspace">
      <div data-testid="crop-canvas" className="cropper-frame" style={{ width, aspectRatio: `${width} / ${height}` }} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onLostPointerCapture={pointerUp}>
        <img src={src} onLoad={onLoad} alt="Source document preview" draggable={false} style={{ width: naturalSize.w ? naturalSize.w * scale : "auto", height: naturalSize.h ? naturalSize.h * scale : "auto", transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px)`, rotate: `${rotation}deg` }} />
        <div className="cropper-grid" aria-hidden="true"><span /><span /><span /><span /></div>
        <div className="cropper-corners" aria-hidden="true" />
      </div>
      <div className="crop-dimensions" aria-label="Image dimensions"><span>Original {naturalSize.w || "-"} × {naturalSize.h || "-"} px</span><span>Output {targetWidth} × {targetHeight} px</span></div>
      <div className="cropper-controls">
        <label htmlFor="zoom-control">Zoom</label>
        <input id="zoom-control" type="range" min="1" max="3" step="0.01" value={zoom} onChange={(event) => onZoomChange(Number(event.target.value))} aria-label="Zoom document preview" />
        <output>{Math.round(zoom * 100)}%</output>
        <button type="button" data-testid="reset-button" onClick={onReset} aria-label="Reset image position, zoom, and rotation">Reset</button>
        <button type="button" onClick={onRotate} aria-label="Rotate image 90 degrees"><span aria-hidden="true">↻</span> Rotate</button>
      </div>
    </div>
  );
}
