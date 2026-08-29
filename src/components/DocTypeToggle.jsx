import React from "react";
import { getSiblingPresets, inferDocType } from "../data/presets.js";

const DOC_TYPE_LABELS = { photo: "Photo", signature: "Signature", thumb: "Left Thumb Impression" };

export default function DocTypeToggle({ presets, preset, onChange }) {
  const siblings = getSiblingPresets(preset, presets);
  if (siblings.length < 2) return null;

  return (
    <div className="doc-type-toggle" role="group" aria-label="Document type">
      {siblings.map((sibling) => {
        const docType = inferDocType(sibling.document);
        const active = sibling.id === preset.id;
        return (
          <button
            key={sibling.id}
            type="button"
            className="doc-type-chip"
            aria-pressed={active}
            data-active={active ? "true" : "false"}
            onClick={() => onChange(sibling.id)}
          >
            {DOC_TYPE_LABELS[docType] || sibling.document}
          </button>
        );
      })}
    </div>
  );
}
