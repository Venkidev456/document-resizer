import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { getPresetGroups } from "../data/presets.js";

export default function PresetPicker({ presets, value, onChange, label = "Exam & document" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const current = presets.find((preset) => preset.id === value) || presets[0];
  const groups = getPresetGroups(presets, query);

  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    const focusTimer = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  function selectPreset(id) {
    onChange(id);
    setOpen(false);
    setQuery("");
  }

  return (
    <div className="preset-combobox" ref={containerRef}>
      <label className="block text-xs font-medium mb-1 preset-combobox-label" htmlFor="preset-combobox-trigger">
        {label}
      </label>
      <button
        type="button"
        id="preset-combobox-trigger"
        data-testid="preset-combobox-trigger"
        className="preset-combobox-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span className="preset-combobox-value">{current ? `${current.exam} — ${current.document}` : "Choose an exam"}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {open && (
        <div className="preset-combobox-panel" role="dialog" aria-label="Choose an exam and document type">
          <div className="preset-combobox-search">
            <Search size={14} aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search exam, authority, or document..."
              aria-label="Search exams"
              data-testid="preset-search-input"
            />
          </div>

          <div className="preset-combobox-list" role="listbox" aria-label="Exam and document presets">
            {groups.length === 0 && <p className="preset-combobox-empty">No exams match "{query}".</p>}
            {groups.map((group) => (
              <div key={group.category} className="preset-combobox-group">
                <p className="preset-combobox-group-label">{group.category}</p>
                {group.exams.map((exam) => (
                  <div key={exam.exam} className="preset-combobox-exam">
                    {exam.items.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        role="option"
                        aria-selected={preset.id === value}
                        aria-label={`${preset.exam} — ${preset.document}`}
                        className="preset-combobox-option"
                        data-selected={preset.id === value ? "true" : "false"}
                        onClick={() => selectPreset(preset.id)}
                      >
                        <span className="preset-combobox-exam-name">{preset.exam}</span>
                        <span className="preset-combobox-doc-name">{preset.document}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>

          <a className="preset-combobox-fallback" href="/contact/">
            Can't find your exam? Tell us and we'll add it.
          </a>
        </div>
      )}
    </div>
  );
}
