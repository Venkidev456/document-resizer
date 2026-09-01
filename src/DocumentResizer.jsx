import React, { useState, useRef, useEffect } from "react";
import { Upload, Camera, Download, RotateCcw, Check, AlertTriangle, ShieldCheck, MonitorSmartphone } from "lucide-react";
import { getPreset, inferDocType, PRESETS } from "./data/presets.js";
import { applyBrightnessContrast, applySignatureCleanup, compressToTarget, getSizeState, processImageInWorker, validateImageFile } from "./processing/processingEngine.js";
import ImageCropper from "./components/ImageCropper.jsx";
import PresetPicker from "./components/PresetPicker.jsx";
import DocTypeToggle from "./components/DocTypeToggle.jsx";
import ComparisonSlider from "./components/ComparisonSlider.jsx";
import { getCopy, getStoredLanguage, LANGUAGES } from "./data/translations.js";
import AdSlot from "./components/AdSlot.jsx";

const DEFAULT_ADJUSTMENTS = { brightness: 0, contrast: 0, cleanupEnabled: false, cleanupThreshold: 235 };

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

const MIN_CROP_W = 280;
const MAX_CROP_W = 560;

function getCropWidth() {
  return Math.min(MAX_CROP_W, Math.max(MIN_CROP_W, window.innerWidth - 32));
}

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

function canvasToPreviewBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", 0.92);
  });
}

export default function DocumentResizer({ initialPresetId, route }) {
  const [presetId, setPresetId] = useState(initialPresetId || PRESETS[0].id);
  const preset = getPreset(presetId);
  const docType = inferDocType(preset.document);
  const [customSpec, setCustomSpec] = useState({ wPx: preset.wPx, hPx: preset.hPx, minKB: preset.minKB, maxKB: preset.maxKB });
  const activeSpec = preset.isCustom ? { ...preset, ...customSpec } : preset;
  const [adjustments, setAdjustments] = useState(DEFAULT_ADJUSTMENTS);
  const [stampMode, setStampMode] = useState("both");
  const [stage, setStage] = useState("upload");
  const [imgSrc, setImgSrc] = useState(null);
  const [imgNatural, setImgNatural] = useState({ w: 0, h: 0 });
  const [file, setFile] = useState(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [cropArea, setCropArea] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [name, setName] = useState("");
  const [dop, setDop] = useState("");
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [language, setLanguage] = useState(getStoredLanguage);
  const [cropWidth, setCropWidth] = useState(getCropWidth);
  const copy = getCopy(language);

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  useEffect(() => {
    function handleResize() {
      setCropWidth(getCropWidth());
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const resultUrl = useObjectUrl(result?.blob);
  const beforeUrl = useObjectUrl(result?.beforeBlob);
  const containerH = Math.round(cropWidth * (activeSpec.hPx / activeSpec.wPx));

  function startOver() {
    setStage("upload"); setImgSrc(null); setFile(null); setResult(null);
    setPan({ x: 0, y: 0 }); setZoom(1); setError(""); setName(""); setDop("");
    setCropArea(null);
    setRotation(0);
    setAdjustments(DEFAULT_ADJUSTMENTS);
    setStampMode("both");
  }

  function handlePreset(id) {
    setPresetId(id);
    setResult(null);
    const nextPreset = getPreset(id);
    setCustomSpec({ wPx: nextPreset.wPx, hPx: nextPreset.hPx, minKB: nextPreset.minKB, maxKB: nextPreset.maxKB });
    setAdjustments(DEFAULT_ADJUSTMENTS);
    if (imgSrc) { setStage("crop"); setPan({ x: 0, y: 0 }); setZoom(1); setCropArea(null); }
    setRotation(0);
  }

  function handleCustomSpecChange(field, value) {
    const numeric = Math.max(1, Number(value) || 0);
    setCustomSpec((current) => ({ ...current, [field]: numeric }));
    setResult(null);
  }

  function onFile(f) {
    if (!f) return;
    const validationError = validateImageFile(f);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setFile(f);
    const reader = new FileReader();
    reader.onload = () => { setImgSrc(reader.result); setPan({ x: 0, y: 0 }); setZoom(1); setRotation(0); setCropArea(null); setResult(null); setStage("crop"); };
    reader.onerror = () => setError("Could not read that file. Try a different photo.");
    reader.readAsDataURL(f);
  }

  function onDrop(event) {
    event.preventDefault();
    setIsDraggingFile(false);
    onFile(event.dataTransfer.files[0]);
  }

  function onImgLoad(e) {
    setImgNatural({ w: e.target.naturalWidth, h: e.target.naturalHeight });
  }

  function coverScale(imgW, imgH) {
    return Math.max(cropWidth / imgW, containerH / imgH);
  }

  function clampPan(nextPan, z) {
    const { w: imgW, h: imgH } = imgNatural;
    if (!imgW) return nextPan;
    const total = coverScale(imgW, imgH) * z;
    const dispW = imgW * total, dispH = imgH * total;
    const maxX = Math.max(0, (dispW - cropWidth) / 2);
    const maxY = Math.max(0, (dispH - containerH) / 2);
    return { x: Math.min(maxX, Math.max(-maxX, nextPan.x)), y: Math.min(maxY, Math.max(-maxY, nextPan.y)) };
  }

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
      const dispX = (cropWidth - dispW) / 2 + pan.x;
      const dispY = (containerH - dispH) / 2 + pan.y;
      const selectedCrop = cropArea || {
        x: (0 - dispX) / total,
        y: (0 - dispY) / total,
        width: cropWidth / total,
        height: containerH / total,
      };
      const srcW = selectedCrop.width;
      const srcH = selectedCrop.height;
      const srcX = Math.max(0, Math.min(selectedCrop.x, imgNatural.w - srcW));
      const srcY = Math.max(0, Math.min(selectedCrop.y, imgNatural.h - srcH));

      const adjustmentsActive = adjustments.brightness !== 0 || adjustments.contrast !== 0 || adjustments.cleanupEnabled;

      if (file.size > 1024 * 1024 && !activeSpec.needsSlate && !adjustmentsActive && typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined") {
        const workerResult = await processImageInWorker({
          bitmap,
          crop: { x: srcX, y: srcY, width: srcW, height: srcH },
          targetWidth: activeSpec.wPx,
          targetHeight: activeSpec.hPx,
          minKB: activeSpec.minKB,
          maxKB: activeSpec.maxKB,
          rotation,
        });
        setResult({
          blob: workerResult.blob,
          beforeBlob: null,
          w: workerResult.width,
          h: workerResult.height,
          sizeKB: workerResult.sizeKB,
          sizeBytes: workerResult.sizeBytes,
          sizeValid: workerResult.sizeValid,
          iterations: workerResult.iterations,
          dimMismatch: false,
        });
        setStage("result");
        return;
      }

      let targetW = activeSpec.wPx, targetH = activeSpec.hPx;
      let canvas = document.createElement("canvas");
      canvas.width = targetW; canvas.height = targetH;
      let ctx = canvas.getContext("2d");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.save();
      ctx.translate(targetW / 2, targetH / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      const rotatedW = rotation % 180 === 0 ? targetW : targetH;
      const rotatedH = rotation % 180 === 0 ? targetH : targetW;
      const fitScale = Math.min(targetW / rotatedW, targetH / rotatedH);
      ctx.drawImage(bitmap, srcX, srcY, srcW, srcH, -(rotatedW * fitScale) / 2, -(rotatedH * fitScale) / 2, rotatedW * fitScale, rotatedH * fitScale);
      ctx.restore();
      if (typeof bitmap.close === "function") bitmap.close();

      const beforeBlob = await canvasToPreviewBlob(canvas);

      if (adjustmentsActive) {
        const imageData = ctx.getImageData(0, 0, targetW, targetH);
        applyBrightnessContrast(imageData, adjustments.brightness, adjustments.contrast);
        if (adjustments.cleanupEnabled) applySignatureCleanup(imageData, adjustments.cleanupThreshold);
        ctx.putImageData(imageData, 0, 0);
      }

      if (activeSpec.needsSlate && stampMode !== "none" && (name || dop)) {
        const slateH = Math.round(targetH * 0.22);
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, targetW, slateH);
        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const showName = name && stampMode !== "dateOnly";
        const showDate = dop && stampMode !== "nameOnly";
        ctx.font = `bold ${Math.round(slateH * 0.36)}px sans-serif`;
        ctx.fillText(showName ? name.toUpperCase() : "", targetW / 2, slateH * 0.34);
        ctx.font = `${Math.round(slateH * 0.28)}px sans-serif`;
        ctx.fillText(showDate ? `DOP: ${dop}` : "", targetW / 2, slateH * 0.76);
      }

      let compression = await compressToTarget(canvas, activeSpec.minKB, activeSpec.maxKB);
      let { blob, iterations } = compression;
      let dimMismatch = false;
      let rounds = 0;
      while (blob && blob.size > activeSpec.maxKB * 1024 && rounds < 3) {
        rounds++;
        const scaled = document.createElement("canvas");
        scaled.width = Math.round(canvas.width * 0.9);
        scaled.height = Math.round(canvas.height * 0.9);
        const sctx = scaled.getContext("2d");
        sctx.drawImage(canvas, 0, 0, scaled.width, scaled.height);
        canvas = scaled;
        targetW = canvas.width; targetH = canvas.height;
        const res = await compressToTarget(canvas, activeSpec.minKB, activeSpec.maxKB);
        compression = res;
        blob = res.blob; iterations += res.iterations;
        dimMismatch = true;
      }

      if (!blob) throw new Error("compression failed");
      setResult({
        blob,
        beforeBlob,
        w: targetW,
        h: targetH,
        sizeKB: compression.sizeKB,
        sizeBytes: compression.sizeBytes,
        sizeValid: compression.sizeValid,
        iterations,
        dimMismatch,
      });
      setStage("result");
    } catch (e) {
      setError("Something went wrong processing that image. Try a different photo or crop.");
    } finally {
      setProcessing(false);
    }
  }

  const sizeState = result ? getSizeState(result.sizeKB, activeSpec.minKB, activeSpec.maxKB) : null;
  const resultBadgeMap = { good: "Pass", warn: "Warning", bad: "Fail", review: "Review" };
  const resultHeaderMap = { good: "Ready for upload", warn: "Needs review", bad: "Needs adjustment", review: "Ready to review" };
  const resultStateAttr = sizeState ?? "review";
  const resultBadgeLabel = resultBadgeMap[resultStateAttr] ?? resultBadgeMap.review;
  const resultHeaderText = resultHeaderMap[resultStateAttr] ?? resultHeaderMap.review;

  let gaugeMinPct = 0, gaugeMaxPct = 100, gaugeCurPct = 0;
  if (result) {
    const trackMin = activeSpec.minKB * 0.5;
    const trackMax = activeSpec.maxKB * 1.4;
    const pct = (v) => Math.max(0, Math.min(100, ((v - trackMin) / (trackMax - trackMin)) * 100));
    gaugeMinPct = pct(activeSpec.minKB);
    gaugeMaxPct = pct(activeSpec.maxKB);
    gaugeCurPct = pct(result.sizeKB);
  }

  const stateColor = sizeState === "good" ? COLORS.good : sizeState === "warn" ? COLORS.warn : COLORS.bad;
  const stateSoft = sizeState === "good" ? COLORS.goodSoft : sizeState === "warn" ? COLORS.warnSoft : COLORS.badSoft;

  return (
    <div style={{ background: COLORS.paper, minHeight: "100vh" }} className="app-shell font-sans text-slate-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;700&family=IBM+Plex+Mono:wght@500;600&display=swap');
        .font-display { font-family: 'Space Grotesk', sans-serif; }
        .font-mono { font-family: 'IBM Plex Mono', monospace; }
      `}</style>

      <header className="app-header px-4 pt-6 pb-4" style={{ borderBottom: `1px solid ${COLORS.line}` }}>
        <img className="brand-logo" src="/kbsnap-logo.svg" alt="KbSnap.in - Exact KB document resizer" />
        <div className="brand-row">
          <div className="header-actions">
            <label className="language-control">{copy.language}
              <select value={language} onChange={(event) => { setLanguage(event.target.value); localStorage.setItem("document-resizer-language", event.target.value); }} aria-label={copy.language}>
                {LANGUAGES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <span className="privacy-pill"><ShieldCheck size={13} /><span>{copy.privacy}</span></span>
          </div>
        </div>
        <h1 className="font-display text-2xl font-bold mt-1" style={{ color: COLORS.ink }}>
          {route ? route.title : "KbSnap.in"}
        </h1>
        <p className="app-tagline">One Snap, Exact KB!</p>
        <p className="app-lede">{copy.lede}</p>

        <div className="trust-strip" aria-label="Trust and privacy highlights">
          <span><ShieldCheck size={14} aria-hidden="true" /> Private &amp; local</span>
          <span><Check size={14} aria-hidden="true" /> Exact size match</span>
          <span><MonitorSmartphone size={14} aria-hidden="true" /> Works in browser</span>
        </div>

        <div className="preset-panel mt-4">
          <PresetPicker presets={PRESETS} value={presetId} onChange={handlePreset} label="Exam & document" />
          <DocTypeToggle presets={PRESETS} preset={preset} onChange={handlePreset} />
        </div>

        {preset.isCustom && (
          <div className="custom-spec-panel mt-3 grid grid-cols-2 gap-2" data-testid="custom-spec-panel">
            <label className="custom-spec-field text-xs" style={{ color: COLORS.muted }}>
              Width (px)
              <input type="number" min="1" value={customSpec.wPx} onChange={(e) => handleCustomSpecChange("wPx", e.target.value)} className="w-full rounded-lg px-3 py-2 text-sm mt-1" style={{ border: `1px solid ${COLORS.line}`, minHeight: 44 }} />
            </label>
            <label className="custom-spec-field text-xs" style={{ color: COLORS.muted }}>
              Height (px)
              <input type="number" min="1" value={customSpec.hPx} onChange={(e) => handleCustomSpecChange("hPx", e.target.value)} className="w-full rounded-lg px-3 py-2 text-sm mt-1" style={{ border: `1px solid ${COLORS.line}`, minHeight: 44 }} />
            </label>
            <label className="custom-spec-field text-xs" style={{ color: COLORS.muted }}>
              Min KB
              <input type="number" min="1" value={customSpec.minKB} onChange={(e) => handleCustomSpecChange("minKB", e.target.value)} className="w-full rounded-lg px-3 py-2 text-sm mt-1" style={{ border: `1px solid ${COLORS.line}`, minHeight: 44 }} />
            </label>
            <label className="custom-spec-field text-xs" style={{ color: COLORS.muted }}>
              Max KB
              <input type="number" min="1" value={customSpec.maxKB} onChange={(e) => handleCustomSpecChange("maxKB", e.target.value)} className="w-full rounded-lg px-3 py-2 text-sm mt-1" style={{ border: `1px solid ${COLORS.line}`, minHeight: 44 }} />
            </label>
          </div>
        )}

        <div className="spec-strip mt-3 flex items-center gap-4 rounded-lg px-3 py-2" style={{ background: COLORS.accentSoft }}>
          <div><span className="spec-label">Pixels</span><strong className="font-mono text-sm" style={{ color: COLORS.ink }}>{activeSpec.wPx}×{activeSpec.hPx}</strong></div>
          <div style={{ width: 1, height: 16, background: COLORS.line }} />
          <div><span className="spec-label">File size</span><strong className="font-mono text-sm" style={{ color: COLORS.ink }}>{activeSpec.minKB}–{activeSpec.maxKB} KB</strong></div>
          <div style={{ width: 1, height: 16, background: COLORS.line }} />
          <div><span className="spec-label">Format</span><strong className="font-mono text-sm" style={{ color: COLORS.ink }}>{activeSpec.format}</strong></div>
        </div>
        <p className="preset-note text-xs mt-2 leading-snug" style={{ color: COLORS.muted }}>{preset.note}</p>
      </header>

      <main className="app-main px-4 py-6">
        <nav className="workflow-steps" aria-label="Preparation steps">
          <span className={stage === "upload" ? "active" : "complete"}>01 {copy.select}</span>
          <span className={stage === "crop" ? "active" : stage === "result" ? "complete" : ""}>02 {copy.adjust}</span>
          <span className={stage === "result" ? "active" : ""}>03 {copy.download}</span>
        </nav>

        {route?.type === "home" && (
          <section className="seo-content-panel mt-4 rounded-2xl p-4 md:p-5" style={{ background: "#fff", border: `1px solid ${COLORS.line}` }}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: COLORS.accent }}>Exam prep made simple</p>
            <h2 className="font-display text-xl md:text-2xl font-bold mt-2" style={{ color: COLORS.ink }}>
              Prepare your form photo and signature in a few taps.
            </h2>
            <p className="mt-3 text-sm leading-6" style={{ color: COLORS.muted }}>
              Pick your exam, upload a clear image, adjust the crop, and export a file that matches the required dimensions and size range for your application portal.
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div className="rounded-xl p-3" style={{ background: COLORS.accentSoft }}>
                <strong className="block text-sm" style={{ color: COLORS.ink }}>Choose your exam</strong>
                <span className="text-xs" style={{ color: COLORS.muted }}>Use the preset for your exam or set your own custom size.</span>
              </div>
              <div className="rounded-xl p-3" style={{ background: COLORS.accentSoft }}>
                <strong className="block text-sm" style={{ color: COLORS.ink }}>Adjust and crop</strong>
                <span className="text-xs" style={{ color: COLORS.muted }}>Fix framing, brightness, and signature cleanup before export.</span>
              </div>
              <div className="rounded-xl p-3" style={{ background: COLORS.accentSoft }}>
                <strong className="block text-sm" style={{ color: COLORS.ink }}>Download the result</strong>
                <span className="text-xs" style={{ color: COLORS.muted }}>Check the size indicator and save the final JPEG for upload.</span>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="font-semibold text-base" style={{ color: COLORS.ink }}>Common checks before uploading</h3>
                <ul className="mt-2 space-y-2 text-sm" style={{ color: COLORS.muted, listStyle: "disc", paddingLeft: 18 }}>
                  <li>Keep the background plain and free from shadows or glare.</li>
                  <li>Match the required pixel size before you submit the image.</li>
                  <li>Confirm the final file stays within the official KB range.</li>
                  <li>Double-check the portal notice before the final submission.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-base" style={{ color: COLORS.ink }}>Quick answers</h3>
                <div className="mt-2 space-y-3 text-sm" style={{ color: COLORS.muted }}>
                  <div>
                    <strong className="block" style={{ color: COLORS.ink }}>Is my image private?</strong>
                    <span>Yes. The processing happens in your browser and stays on your device.</span>
                  </div>
                  <div>
                    <strong className="block" style={{ color: COLORS.ink }}>Should I trust the preset?</strong>
                    <span>Use it as a preparation aid, but compare it with the latest notification before final submission.</span>
                  </div>
                  <div>
                    <strong className="block" style={{ color: COLORS.ink }}>What format should I use?</strong>
                    <span>Most portals accept JPG or JPEG, so keep the final export in that format for a clean upload.</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {error && (
          <div className="error-banner rounded-lg px-3 py-2 mb-4 text-sm" style={{ background: COLORS.badSoft, color: COLORS.bad }}>
            {error}
          </div>
        )}

        {stage === "upload" && (
          <div
            role="group"
            aria-label="Upload an image"
            tabIndex="0"
            className="upload-panel flex flex-col items-center gap-3 py-10 rounded-2xl"
            style={{ border: `1.5px dashed ${isDraggingFile ? COLORS.accent : COLORS.line}`, background: isDraggingFile ? COLORS.accentSoft : COLORS.card }}
            onDragOver={(event) => { event.preventDefault(); setIsDraggingFile(true); }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={onDrop}
            onKeyDown={(event) => {
              if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) fileInputRef.current.click();
            }}
          >
            <div className="upload-icon w-12 h-12 rounded-full flex items-center justify-center" style={{ background: COLORS.accentSoft }}>
              <Upload size={22} color={COLORS.accent} />
            </div>
            <p className="upload-title text-sm font-medium" style={{ color: COLORS.ink }}>{isDraggingFile ? copy.release : copy.drop}</p>
            <p className="upload-subtitle">{copy.uploadHint}</p>
            <div className="flex gap-3 mt-2">
              <button
                data-testid="camera-button"
                onClick={() => cameraInputRef.current.click()}
                className="flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold"
                style={{ background: COLORS.ink, color: "#fff", minHeight: 48 }}
              >
                <Camera size={16} /> Camera
              </button>
              <button
                data-testid="upload-button"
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
          <div className="workspace-panel">
            <div className="workspace-topbar">
              <div>
                <p className="panel-kicker">Crop to requirement</p>
                <h3>{activeSpec.wPx} × {activeSpec.hPx}px</h3>
              </div>
              <div className="workspace-metrics">
                <span>{activeSpec.minKB}–{activeSpec.maxKB} KB</span>
                <span>{activeSpec.format}</span>
              </div>
            </div>

            <ImageCropper
              src={imgSrc}
              naturalSize={imgNatural}
              width={cropWidth}
              height={containerH}
              targetWidth={activeSpec.wPx}
              targetHeight={activeSpec.hPx}
              pan={pan}
              zoom={zoom}
              rotation={rotation}
              onLoad={onImgLoad}
              onPanChange={(nextPan) => setPan(nextPan)}
              onZoomChange={onZoomChange}
              onReset={() => { setPan({ x: 0, y: 0 }); setZoom(1); setRotation(0); setCropArea(null); }}
              onRotate={() => setRotation((value) => (value + 90) % 360)}
              onChange={setCropArea}
            />

            {preset.needsSlate && (
              <div className="mt-4 space-y-2" data-testid="stamp-panel">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Candidate name"
                  className="w-full rounded-lg px-3 py-3 text-sm"
                  style={{ border: `1px solid ${COLORS.line}`, minHeight: 48, textTransform: "uppercase" }}
                />
                <input
                  value={dop}
                  onChange={(e) => setDop(e.target.value)}
                  placeholder="Date of photo (DD/MM/YYYY)"
                  className="w-full rounded-lg px-3 py-3 text-sm mt-2"
                  style={{ border: `1px solid ${COLORS.line}`, minHeight: 48 }}
                />
                <label className="block text-xs font-medium" style={{ color: COLORS.muted }}>
                  Stamp overlay
                  <select
                    value={stampMode}
                    onChange={(e) => setStampMode(e.target.value)}
                    className="w-full rounded-lg px-3 py-2 text-sm mt-1"
                    style={{ border: `1px solid ${COLORS.line}`, minHeight: 44 }}
                  >
                    <option value="both">Both name &amp; date</option>
                    <option value="nameOnly">Name only</option>
                    <option value="dateOnly">Date only</option>
                    <option value="none">No overlay</option>
                  </select>
                </label>
              </div>
            )}

            <div className="adjustments-panel mt-4" data-testid="adjustments-panel">
              <div className="adjustment-card">
                <label className="block text-xs font-medium" style={{ color: COLORS.muted }}>
                  Brightness ({adjustments.brightness})
                  <input
                    type="range" min="-100" max="100" value={adjustments.brightness}
                    aria-label="Brightness"
                    onChange={(e) => setAdjustments((current) => ({ ...current, brightness: Number(e.target.value) }))}
                    className="w-full mt-1"
                  />
                </label>
              </div>

              <div className="adjustment-card">
                <label className="block text-xs font-medium" style={{ color: COLORS.muted }}>
                  Contrast ({adjustments.contrast})
                  <input
                    type="range" min="-100" max="100" value={adjustments.contrast}
                    aria-label="Contrast"
                    onChange={(e) => setAdjustments((current) => ({ ...current, contrast: Number(e.target.value) }))}
                    className="w-full mt-1"
                  />
                </label>
              </div>

              {docType === "signature" && (
                <div className="adjustment-card signature-cleanup">
                  <label className="flex items-center gap-2 text-xs font-medium" style={{ color: COLORS.muted, minHeight: 44 }}>
                    <input
                      type="checkbox"
                      checked={adjustments.cleanupEnabled}
                      onChange={(e) => setAdjustments((current) => ({ ...current, cleanupEnabled: e.target.checked }))}
                    />
                    Clean up signature background
                  </label>
                  {adjustments.cleanupEnabled && (
                    <label className="block text-xs font-medium" style={{ color: COLORS.muted, marginTop: 12 }}>
                      Cleanup threshold ({adjustments.cleanupThreshold})
                      <input
                        type="range" min="150" max="255" value={adjustments.cleanupThreshold}
                        aria-label="Signature cleanup threshold"
                        onChange={(e) => setAdjustments((current) => ({ ...current, cleanupThreshold: Number(e.target.value) }))}
                        className="w-full mt-1"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>

            <button
              data-testid="process-button"
              onClick={processImage}
              disabled={processing}
              aria-busy={processing ? "true" : "false"}
              className="w-full mt-4 rounded-lg py-3 text-sm font-semibold"
              style={{ background: COLORS.ink, color: "#fff", minHeight: 48, opacity: processing ? 0.6 : 1 }}
            >
              {processing ? copy.processing : copy.process}
            </button>
          </div>
        )}

        {stage === "result" && result && (
          <div className="result-panel">
            <div className="result-summary-header">
              <div>
                <p className="panel-kicker">Final output</p>
                <h3>{resultHeaderText}</h3>
              </div>
              <span className="result-status-badge" data-state={resultStateAttr}>
                {resultBadgeLabel}
              </span>
            </div>

            <div className="mx-auto rounded-md overflow-hidden" style={{ width: cropWidth, maxWidth: "100%", border: `1px solid ${COLORS.line}` }}>
              {beforeUrl ? (
                <ComparisonSlider
                  beforeSrc={beforeUrl}
                  afterSrc={resultUrl}
                  width={cropWidth}
                  height={Math.round(cropWidth * (result.h / result.w))}
                  beforeAlt="Original crop before adjustments"
                  afterAlt="Processed document"
                />
              ) : (
                <img src={resultUrl} alt="Processed document" style={{ width: "100%", display: "block" }} />
              )}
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
              <span>{activeSpec.minKB}KB</span>
              <span>{activeSpec.maxKB}KB</span>
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-lg px-3 py-2" style={{ background: stateSoft }} role="status" aria-live="polite" data-testid="size-gauge" data-state={sizeState}>
              {sizeState === "good" ? <Check size={16} color={stateColor} /> : <AlertTriangle size={16} color={stateColor} />}
              <span className="font-mono text-sm font-semibold" style={{ color: stateColor }}>
                {result.sizeKB.toFixed(1)} KB — {
                  result.sizeKB >= activeSpec.minKB && result.sizeKB <= activeSpec.maxKB
                    ? `within ${activeSpec.minKB}–${activeSpec.maxKB} KB`
                    : result.sizeKB < activeSpec.minKB
                      ? `below ${activeSpec.minKB} KB minimum`
                      : `above ${activeSpec.maxKB} KB maximum`
                }
              </span>
            </div>

            {result.dimMismatch && (
              <p className="text-xs mt-2" style={{ color: COLORS.warn }}>
                Output was scaled to {result.w}×{result.h}px to meet the byte limit — slightly under the {activeSpec.wPx}×{activeSpec.hPx}px spec. A simpler background helps preserve exact dimensions.
              </p>
            )}

            {result.sizeValid ? (
              <a
                data-testid="download-button"
                href={resultUrl}
                download={`${presetId}-${result.w}x${result.h}.jpg`}
                className="w-full mt-4 rounded-lg py-3 text-sm font-semibold flex items-center justify-center gap-2"
                style={{ background: COLORS.ink, color: "#fff", minHeight: 48 }}
              >
                <Download size={16} /> Download JPEG
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="w-full mt-4 rounded-lg py-3 text-sm font-semibold flex items-center justify-center gap-2"
                style={{ background: COLORS.line, color: COLORS.muted, minHeight: 48, cursor: "not-allowed" }}
              >
                <AlertTriangle size={16} /> Adjust image to download
              </button>
            )}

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

      <AdSlot />

      <footer className="px-4 py-5 flex items-center gap-2" style={{ borderTop: `1px solid ${COLORS.line}` }}>
        <ShieldCheck size={14} color={COLORS.muted} />
        <p className="text-xs" style={{ color: COLORS.muted }}>{copy.footerPrivacy}</p>
        <span className="copyright">© 2026 KbSnap.in. All rights reserved.</span>
        <nav className="footer-links" aria-label="Site links">
          <a href="/about/">About</a>
          <a href="/privacy-policy/">Privacy</a>
          <a href="/terms-of-service/">Terms</a>
          <a href="/contact/">Contact</a>
        </nav>
      </footer>
    </div>
  );
}
