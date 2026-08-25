import React, { useState, useRef, useEffect } from "react";
import { Upload, Camera, Download, RotateCcw, Check, AlertTriangle, ShieldCheck } from "lucide-react";

const PRESETS = [
  { id: "ssc-cgl-signature", exam: "SSC CGL 2026", doc: "Signature", wPx: 708, hPx: 236, minKB: 10, maxKB: 20, note: "Black or blue ink on white paper. Signature should fill at least 80% of the box." },
  { id: "ssc-gd-photo", exam: "SSC GD / CHSL / MTS", doc: "Passport Photo", wPx: 413, hPx: 531, minKB: 20, maxKB: 50, note: "White or light background. Face covers 70–80% of the frame. No spectacle glare or caps." },
  { id: "ssc-gd-signature", exam: "SSC GD / CHSL / MTS", doc: "Signature", wPx: 708, hPx: 236, minKB: 10, maxKB: 20, note: "Clear horizontal alignment, non-blurry. Black ink preferred." },
  { id: "upsc-ias-photo", exam: "UPSC IAS / Civil Services", doc: "Photograph", wPx: 350, hPx: 350, minKB: 20, maxKB: 100, note: "White background. Include candidate name and Date of Photo on the slate below.", needsSlate: true },
  { id: "upsc-ias-signature", exam: "UPSC IAS / Civil Services", doc: "Signature", wPx: 413, hPx: 177, minKB: 10, maxKB: 50, note: "Black ink on plain white background, centered and legible." },
  { id: "jee-main-photo", exam: "NTA JEE Main 2026", doc: "Passport Photo", wPx: 413, hPx: 531, minKB: 10, maxKB: 200, note: "White background. Both ears clearly visible. Zero glare on spectacles." },
  { id: "neet-postcard-photo", exam: "NTA NEET UG 2026", doc: "Postcard Photo", wPx: 1200, hPx: 1800, minKB: 10, maxKB: 200, note: "Large 4×6in format. Clear white background. Full head and shoulders visible." },
  { id: "ibps-sbi-photo", exam: "IBPS / SBI Bank PO", doc: "Passport Photo", wPx: 200, hPx: 230, minKB: 20, maxKB: 50, note: "Light, preferably white, background. Relaxed expression." },
  { id: "ibps-sbi-signature", exam: "IBPS / SBI Bank PO", doc: "Signature / Left Thumb", wPx: 140, hPx: 60, minKB: 10, maxKB: 20, note: "White paper, black ink. Thumb impression clear, without smudging." },
];

const COLORS = {
  ink: "#12203D",
  paper: "#F7F6F1",
  card: "#FFFFFF",
  line: "#DCD8CC",
  accent: "#2A4B8D",
  accentSoft: "#E4EAF7",
  good: "#1F7A4D",
  goodSoft: "#DFF3E7",
  warn: "#B4790E",
  warnSoft: "#FBEBCF",
  bad: "#B23A2E",
  badSoft: "#FBE4E1",
  muted: "#6B7280",
};

const CROP_W = 240;

function useObjectUrl(blob) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!blob) { setUrl(null); return; }
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url;
}

async function loadBitmap(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch (e) {
    return await createImageBitmap(file);
  }
}

async function compressToTarget(canvas, minKB, maxKB) {
  const minBytes = minKB * 1024;
  const maxBytes = maxKB * 1024;
  const toBlob = (q) => new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/jpeg", q));
  let qLow = 0.02, qHigh = 1.0, iterations = 0, best = null, bestDiff = Infinity;
  while (iterations < 9 && qHigh - qLow > 0.015) {
    iterations++;
    const qMid = (qLow + qHigh) / 2;
    const blob = await toBlob(qMid);
    const size = blob.size;
    const diff = size < minBytes ? minBytes - size : size > maxBytes ? size - maxBytes : 0;
    if (diff < bestDiff) { bestDiff = diff; best = blob; }
    if (size > maxBytes) qHigh = qMid;
    else if (size < minBytes) qLow = qMid;
    else { best = blob; bestDiff = 0; break; }
  }
  return { blob: best, iterations };
}

export default function DocumentResizer() {
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const preset = PRESETS.find((p) => p.id === presetId);
  const [stage, setStage] = useState("upload");
  const [imgSrc, setImgSrc] = useState(null);
  const [imgNatural, setImgNatural] = useState({ w: 0, h: 0 });
  const [file, setFile] = useState(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [name, setName] = useState("");
  const [dop, setDop] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const dragRef = useRef(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const resultUrl = useObjectUrl(result?.blob);
  const containerH = Math.round(CROP_W * (preset.hPx / preset.wPx));

  function startOver() {
    setStage("upload"); setImgSrc(null); setFile(null); setResult(null);
    setPan({ x: 0, y: 0 }); setZoom(1); setError(""); setName(""); setDop("");
  }

  function handlePreset(id) {
    setPresetId(id);
    setResult(null);
    if (imgSrc) { setStage("crop"); setPan({ x: 0, y: 0 }); setZoom(1); }
  }

  function onFile(f) {
    if (!f) return;
    setError("");
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => { setImgSrc(reader.result); setPan({ x: 0, y: 0 }); setZoom(1); setResult(null); setStage("crop"); };
    reader.onerror = () => setError("Could not read that file. Try a different photo.");
    reader.readAsDataURL(f);
  }

  function onImgLoad(e) {
    setImgNatural({ w: e.target.naturalWidth, h: e.target.naturalHeight });
  }

  function coverScale(imgW, imgH) {
    return Math.max(CROP_W / imgW, containerH / imgH);
  }

  function clampPan(nextPan, z) {
    const { w: imgW, h: imgH } = imgNatural;
    if (!imgW) return nextPan;
    const total = coverScale(imgW, imgH) * z;
    const dispW = imgW * total, dispH = imgH * total;
    const maxX = Math.max(0, (dispW - CROP_W) / 2);
    const maxY = Math.max(0, (dispH - containerH) / 2);
    return { x: Math.min(maxX, Math.max(-maxX, nextPan.x)), y: Math.min(maxY, Math.max(-maxY, nextPan.y)) };
  }

  function onPointerDown(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, panStart: pan };
  }
  function onPointerMove(e) {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const next = { x: dragRef.current.panStart.x + dx, y: dragRef.current.panStart.y + dy };
    setPan(clampPan(next, zoom));
  }
  function onPointerUp() { dragRef.current = null; }

  function onZoomChange(z) {
    setZoom(z);
    setPan((p) => clampPan(p, z));
  }

  async function processImage() {
    if (!imgNatural.w || !file) return;
    setProcessing(true); setError("");
    try {
      const bitmap = await loadBitmap(file);
      const total = coverScale(imgNatural.w, imgNatural.h) * zoom;
      const dispW = imgNatural.w * total, dispH = imgNatural.h * total;
      const dispX = (CROP_W - dispW) / 2 + pan.x;
      const dispY = (containerH - dispH) / 2 + pan.y;
      let srcX = (0 - dispX) / total;
      let srcY = (0 - dispY) / total;
      let srcW = CROP_W / total;
      let srcH = containerH / total;
      srcX = Math.max(0, Math.min(srcX, imgNatural.w - srcW));
      srcY = Math.max(0, Math.min(srcY, imgNatural.h - srcH));

      let targetW = preset.wPx, targetH = preset.hPx;
      let canvas = document.createElement("canvas");
      canvas.width = targetW; canvas.height = targetH;
      let ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(bitmap, srcX, srcY, srcW, srcH, 0, 0, targetW, targetH);

      if (preset.needsSlate && (name || dop)) {
        const slateH = Math.round(targetH * 0.22);
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, targetW, slateH);
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `bold ${Math.round(slateH * 0.36)}px sans-serif`;
        ctx.fillText((name || "").toUpperCase(), targetW / 2, slateH * 0.34);
        ctx.font = `${Math.round(slateH * 0.28)}px sans-serif`;
        ctx.fillText(dop ? `DOP: ${dop}` : "", targetW / 2, slateH * 0.76);
      }

      let { blob, iterations } = await compressToTarget(canvas, preset.minKB, preset.maxKB);
      let dimMismatch = false;
      let rounds = 0;
      while (blob && blob.size > preset.maxKB * 1024 && rounds < 3) {
        rounds++;
        const scaled = document.createElement("canvas");
        scaled.width = Math.round(canvas.width * 0.9);
        scaled.height = Math.round(canvas.height * 0.9);
        const sctx = scaled.getContext("2d");
        sctx.drawImage(canvas, 0, 0, scaled.width, scaled.height);
        canvas = scaled;
        targetW = canvas.width; targetH = canvas.height;
        const res = await compressToTarget(canvas, preset.minKB, preset.maxKB);
        blob = res.blob; iterations += res.iterations;
        dimMismatch = true;
      }

      if (!blob) throw new Error("compression failed");
      setResult({ blob, w: targetW, h: targetH, sizeKB: blob.size / 1024, iterations, dimMismatch });
      setStage("result");
    } catch (e) {
      setError("Something went wrong processing that image. Try a different photo or crop.");
    } finally {
      setProcessing(false);
    }
  }

  const sizeState = result
    ? (result.sizeKB < preset.minKB || result.sizeKB > preset.maxKB
        ? "bad"
        : (result.sizeKB - preset.minKB < (preset.maxKB - preset.minKB) * 0.08 ||
           preset.maxKB - result.sizeKB < (preset.maxKB - preset.minKB) * 0.08)
          ? "warn"
          : "good")
    : null;

  let gaugeMinPct = 0, gaugeMaxPct = 100, gaugeCurPct = 0;
  if (result) {
    const trackMin = preset.minKB * 0.5;
    const trackMax = preset.maxKB * 1.4;
    const pct = (v) => Math.max(0, Math.min(100, ((v - trackMin) / (trackMax - trackMin)) * 100));
    gaugeMinPct = pct(preset.minKB);
    gaugeMaxPct = pct(preset.maxKB);
    gaugeCurPct = pct(result.sizeKB);
  }

  const stateColor = sizeState === "good" ? COLORS.good : sizeState === "warn" ? COLORS.warn : COLORS.bad;
  const stateSoft = sizeState === "good" ? COLORS.goodSoft : sizeState === "warn" ? COLORS.warnSoft : COLORS.badSoft;

  return (
    <div style={{ background: COLORS.paper, minHeight: "100vh" }} className="font-sans text-slate-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
      `}</style>

      <header className="px-4 pt-6 pb-4" style={{ borderBottom: `1px solid ${COLORS.line}` }}>
        <p className="font-mono uppercase" style={{ color: COLORS.accent, fontSize: 11, letterSpacing: "0.12em" }}>
          Government Exam Utility
        </p>
        <h1 className="font-display text-2xl font-bold mt-1" style={{ color: COLORS.ink }}>Document Resizer</h1>

        <div className="mt-4">
          <label className="block text-xs font-medium mb-1" style={{ color: COLORS.muted }}>Exam &amp; document</label>
          <select
            value={presetId}
            onChange={(e) => handlePreset(e.target.value)}
            className="w-full rounded-lg px-3 py-3 text-sm font-medium"
            style={{ border: `1px solid ${COLORS.line}`, background: COLORS.card, minHeight: 48 }}
          >
            {PRESETS.map((p) => (
              <option key={p.id} value={p.id}>{p.exam} — {p.doc}</option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex items-center gap-4 rounded-lg px-3 py-2" style={{ background: COLORS.accentSoft }}>
          <div className="font-mono text-sm font-semibold" style={{ color: COLORS.ink }}>{preset.wPx}×{preset.hPx}px</div>
          <div style={{ width: 1, height: 16, background: COLORS.line }} />
          <div className="font-mono text-sm font-semibold" style={{ color: COLORS.ink }}>{preset.minKB}–{preset.maxKB}KB</div>
          <div style={{ width: 1, height: 16, background: COLORS.line }} />
          <div className="font-mono text-sm font-semibold" style={{ color: COLORS.ink }}>JPEG</div>
        </div>
        <p className="text-xs mt-2 leading-snug" style={{ color: COLORS.muted }}>{preset.note}</p>
      </header>

      <main className="px-4 py-6">
        {error && (
          <div className="rounded-lg px-3 py-2 mb-4 text-sm" style={{ background: COLORS.badSoft, color: COLORS.bad }}>
            {error}
          </div>
        )}

        {stage === "upload" && (
          <div className="flex flex-col items-center gap-3 py-10 rounded-2xl" style={{ border: `1.5px dashed ${COLORS.line}`, background: COLORS.card }}>
            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: COLORS.accentSoft }}>
              <Upload size={22} color={COLORS.accent} />
            </div>
            <p className="text-sm font-medium" style={{ color: COLORS.ink }}>Add a photo to crop and resize</p>
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => cameraInputRef.current.click()}
                className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold"
                style={{ background: COLORS.ink, color: "#fff", minHeight: 48 }}
              >
                <Camera size={16} /> Camera
              </button>
              <button
                onClick={() => fileInputRef.current.click()}
                className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold"
                style={{ border: `1px solid ${COLORS.ink}`, color: COLORS.ink, minHeight: 48 }}
              >
                <Upload size={16} /> Gallery
              </button>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files[0])} />
            <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => onFile(e.target.files[0])} />
          </div>
        )}

        {stage === "crop" && imgSrc && (
          <div>
            <div className="relative mx-auto" style={{ width: CROP_W, height: containerH }}>
              <div
                className="absolute inset-0 overflow-hidden rounded-md"
                style={{ background: "#000", touchAction: "none", cursor: "grab" }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              >
                <img
                  src={imgSrc}
                  onLoad={onImgLoad}
                  alt=""
                  draggable={false}
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: imgNatural.w ? imgNatural.w * coverScale(imgNatural.w, imgNatural.h) * zoom : "auto",
                    height: imgNatural.h ? imgNatural.h * coverScale(imgNatural.w, imgNatural.h) * zoom : "auto",
                    transform: `translate(-50%, -50%) translate(${pan.x}px, ${pan.y}px)`,
                    maxWidth: "none",
                  }}
                />
              </div>
              <div className="absolute w-4 h-4 pointer-events-none" style={{ top: 0, left: 0, borderTop: `2px solid ${COLORS.accent}`, borderLeft: `2px solid ${COLORS.accent}` }} />
              <div className="absolute w-4 h-4 pointer-events-none" style={{ top: 0, right: 0, borderTop: `2px solid ${COLORS.accent}`, borderRight: `2px solid ${COLORS.accent}` }} />
              <div className="absolute w-4 h-4 pointer-events-none" style={{ bottom: 0, left: 0, borderBottom: `2px solid ${COLORS.accent}`, borderLeft: `2px solid ${COLORS.accent}` }} />
              <div className="absolute w-4 h-4 pointer-events-none" style={{ bottom: 0, right: 0, borderBottom: `2px solid ${COLORS.accent}`, borderRight: `2px solid ${COLORS.accent}` }} />
            </div>
            <p className="text-center font-mono mt-2" style={{ color: COLORS.muted, fontSize: 11 }}>Drag to reposition</p>

            <div className="mt-4 flex items-center gap-3">
              <span className="font-mono" style={{ color: COLORS.muted, fontSize: 11 }}>Zoom</span>
              <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => onZoomChange(parseFloat(e.target.value))} className="flex-1" />
            </div>

            {preset.needsSlate && (
              <div className="mt-4 space-y-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Candidate name"
                  className="w-full rounded-lg px-3 py-3 text-sm"
                  style={{ border: `1px solid ${COLORS.line}`, minHeight: 48 }}
                />
                <input
                  value={dop}
                  onChange={(e) => setDop(e.target.value)}
                  placeholder="Date of photo (DD/MM/YYYY)"
                  className="w-full rounded-lg px-3 py-3 text-sm mt-2"
                  style={{ border: `1px solid ${COLORS.line}`, minHeight: 48 }}
                />
              </div>
            )}

            <button
              onClick={processImage}
              disabled={processing}
              className="w-full mt-4 rounded-lg py-3 text-sm font-semibold"
              style={{ background: COLORS.ink, color: "#fff", minHeight: 48, opacity: processing ? 0.6 : 1 }}
            >
              {processing ? "Processing…" : "Crop & Compress"}
            </button>
          </div>
        )}

        {stage === "result" && result && (
          <div>
            <div className="mx-auto rounded-md overflow-hidden" style={{ width: CROP_W, border: `1px solid ${COLORS.line}` }}>
              <img src={resultUrl} alt="Processed document" style={{ width: "100%", display: "block" }} />
            </div>

            <div className="mt-5 relative" style={{ height: 24 }}>
              <div className="absolute rounded-full" style={{ left: 0, right: 0, top: 8, height: 8, background: COLORS.line }} />
              <div
                className="absolute rounded-full"
                style={{ top: 8, height: 8, left: `${gaugeMinPct}%`, width: `${Math.max(2, gaugeMaxPct - gaugeMinPct)}%`, background: COLORS.goodSoft }}
              />
              <div
                className="absolute"
                style={{
                  left: `calc(${gaugeCurPct}% - 6px)`,
                  top: 2,
                  width: 12,
                  height: 12,
                  borderRadius: 9999,
                  background: stateColor,
                  border: "2px solid #fff",
                  boxShadow: "0 0 0 1px rgba(0,0,0,0.15)",
                }}
              />
            </div>
            <div className="flex justify-between font-mono" style={{ color: COLORS.muted, fontSize: 10 }}>
              <span>{preset.minKB}KB</span>
              <span>{preset.maxKB}KB</span>
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-lg px-3 py-2" style={{ background: stateSoft }}>
              {sizeState === "good" ? <Check size={16} color={stateColor} /> : <AlertTriangle size={16} color={stateColor} />}
              <span className="font-mono text-sm font-semibold" style={{ color: stateColor }}>
                {result.sizeKB.toFixed(1)} KB — {
                  result.sizeKB >= preset.minKB && result.sizeKB <= preset.maxKB
                    ? `within ${preset.minKB}–${preset.maxKB} KB`
                    : result.sizeKB < preset.minKB
                      ? `below ${preset.minKB} KB minimum`
                      : `above ${preset.maxKB} KB maximum`
                }
              </span>
            </div>

            {result.dimMismatch && (
              <p className="text-xs mt-2" style={{ color: COLORS.warn }}>
                Output was scaled to {result.w}×{result.h}px to meet the byte limit — slightly under the {preset.wPx}×{preset.hPx}px spec. A simpler background helps preserve exact dimensions.
              </p>
            )}

            <a
              href={resultUrl}
              download={`${presetId}-${result.w}x${result.h}.jpg`}
              className="w-full mt-4 rounded-lg py-3 text-sm font-semibold flex items-center justify-center gap-2"
              style={{ background: COLORS.ink, color: "#fff", minHeight: 48 }}
            >
              <Download size={16} /> Download JPEG
            </a>

            <div className="flex gap-3 mt-3">
              <button
                onClick={() => setStage("crop")}
                className="flex-1 rounded-lg py-3 text-sm font-semibold flex items-center justify-center gap-2"
                style={{ border: `1px solid ${COLORS.ink}`, color: COLORS.ink, minHeight: 48 }}
              >
                <RotateCcw size={16} /> Adjust crop
              </button>
              <button
                onClick={startOver}
                className="flex-1 rounded-lg py-3 text-sm font-semibold"
                style={{ border: `1px solid ${COLORS.line}`, color: COLORS.muted, minHeight: 48 }}
              >
                New photo
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="px-4 py-5 flex items-center gap-2" style={{ borderTop: `1px solid ${COLORS.line}` }}>
        <ShieldCheck size={14} color={COLORS.muted} />
        <p className="text-xs" style={{ color: COLORS.muted }}>Processed entirely on your device. Nothing is uploaded or stored.</p>
      </footer>
    </div>
  );
}
