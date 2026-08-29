import React, { useRef, useState } from "react";

/** Clamps a pointer clientX position to a 0-100 percentage within the given rect bounds. */
export function computeDividerPercent(clientX, rectLeft, rectWidth) {
  if (!rectWidth) return 50;
  const raw = ((clientX - rectLeft) / rectWidth) * 100;
  return Math.max(0, Math.min(100, raw));
}

export default function ComparisonSlider({ beforeSrc, afterSrc, width, height, beforeAlt, afterAlt }) {
  const [percent, setPercent] = useState(50);
  const frameRef = useRef(null);

  function updateFromClientX(clientX) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPercent(computeDividerPercent(clientX, rect.left, rect.width));
  }

  return (
    <div
      ref={frameRef}
      className="comparison-slider"
      data-testid="comparison-slider"
      style={{ width, height, maxWidth: "100%" }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        updateFromClientX(event.clientX);
      }}
      onPointerMove={(event) => {
        if (event.buttons !== 1) return;
        updateFromClientX(event.clientX);
      }}
    >
      <img src={afterSrc} alt={afterAlt || "Processed document"} className="comparison-slider-after" draggable="false" />
      <div className="comparison-slider-before-wrap" style={{ width: `${percent}%` }}>
        <img src={beforeSrc} alt={beforeAlt || "Original document"} className="comparison-slider-before" draggable="false" style={{ width }} />
      </div>
      <div className="comparison-slider-handle" style={{ left: `${percent}%` }}>
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(percent)}
          aria-label="Compare original and processed image"
          onChange={(event) => setPercent(Number(event.target.value))}
        />
      </div>
    </div>
  );
}
