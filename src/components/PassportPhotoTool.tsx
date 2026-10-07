'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Camera, Download, FileImage, Printer, RotateCcw, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ImageCropper, { clampCropPan, type CropArea } from './ImageCropper';
import MobileActionBar from './tool-ui/MobileActionBar';
import ShareFileButton from './tool-ui/ShareFileButton';
import {
  CropPreview,
  FaceGuideOverlay,
  PassportChecklist,
  PhotoTips,
  SheetPreview,
  StepIndicator,
  type ChecklistItem,
} from './PassportPhotoGuides';
import PassFailSeal from './PassFailSeal';
import { downloadBlob } from '@/lib/download';
import ResultNextSteps from './ResultNextSteps';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import ResultPreview from './tool-ui/ResultPreview';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import { smartFileName } from '@/lib/fileNames';
import { errorTypeOf, fileTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';
import {
  decodeHeic,
  isHeicFile,
  processImage,
  validateImageFile,
  type ProcessResult,
} from '@/processing/processingEngine';
import {
  brightnessVerdict,
  computeSheetLayout,
  fromMm,
  isLowResolution,
  meanLuminance,
  mmToPx,
  PHOTO_PRESETS,
  PRINT_DPI,
  SHEETS,
  toMm,
  type LengthUnit,
  type SheetId,
} from '@/processing/passportPhoto';

const QUICK_KB = [20, 50, 100, 200];
const COPY_OPTIONS = [1, 2, 4, 6, 8, 12];
const NUDGE_PX = 4;
const UNIT_LABELS: Record<LengthUnit, string> = { mm: 'mm', cm: 'cm', in: 'inch' };
const TOOL = 'passport-size-photo-maker';
const PASSPORT_NEXT_STEPS = [
  { href: '/tools/photo-signature-joiner', label: 'Join photo + signature in one image' },
  { href: '/tools/signature-resize', label: 'Resize your signature' },
  { href: '/tools/jpg-to-pdf', label: 'Convert the photo to PDF' },
];

function saveBlob(blob: Blob, name: string) {
  downloadBlob(blob, name);
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not create the image.'))), 'image/jpeg', quality);
  });
}

/** Average brightness of a finished photo, measured on a small downscaled copy. */
async function measureLuminance(blob: Blob): Promise<number | null> {
  if (typeof createImageBitmap !== 'function') return null;
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = Math.max(1, Math.round((64 * bitmap.height) / bitmap.width));
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return null;
  }
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return meanLuminance(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
}

export default function PassportPhotoTool() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [crop, setCrop] = useState<CropArea | null>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [brightness, setBrightness] = useState(0);
  const [presetId, setPresetId] = useState(PHOTO_PRESETS[0].id);
  const [customMm, setCustomMm] = useState({ w: 35, h: 45 });
  const [unit, setUnit] = useState<LengthUnit>('mm');
  const [maxKB, setMaxKB] = useState(100);
  const [customKB, setCustomKB] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [luminance, setLuminance] = useState<{ result: ProcessResult; value: number } | null>(null);
  const [sheetId, setSheetId] = useState<SheetId>('4x6');
  const [copies, setCopies] = useState(0);
  const [cutLines, setCutLines] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'' | 'photo' | 'sheet'>('');
  const [result, setResult] = useState<ProcessResult | null>(null);
  // Tied to the result it explains, so changing a setting (which clears the result) also clears a target failure.
  const [failure, setFailure] = useState<{ reason: string; result: ProcessResult | null; job: 'photo' | 'jpg' | 'pdf' } | null>(null);
  const [downloadedResult, setDownloadedResult] = useState<ProcessResult | null>(null);
  const [sheetDownloaded, setSheetDownloaded] = useState(false);
  const downloadRef = useRevealDownload(result?.status === 'pass');
  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const sizeSelectRef = useRef<HTMLSelectElement | null>(null);
  const createButtonRef = useRef<HTMLButtonElement | null>(null);
  const [availableWidth, setAvailableWidth] = useState(300);

  useEffect(() => setIsHydrated(true), []);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
  useEffect(() => {
    const container = previewContainerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setAvailableWidth(Math.max(120, Math.floor(entry.contentRect.width)));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [file]);
  useEffect(() => {
    if (result?.status !== 'pass') return;
    let cancelled = false;
    measureLuminance(result.blob)
      .then((value) => { if (!cancelled && value !== null) setLuminance({ result, value }); })
      .catch(() => { /* Brightness stays unmeasured; the checklist then skips that row. */ });
    return () => { cancelled = true; };
  }, [result]);

  const preset = PHOTO_PRESETS.find((p) => p.id === presetId);
  const sizeMm = preset ? { w: preset.widthMm, h: preset.heightMm } : customMm;
  const sizeValid = sizeMm.w >= 10 && sizeMm.w <= 100 && sizeMm.h >= 10 && sizeMm.h <= 150;
  const photoPx = { w: mmToPx(sizeMm.w), h: mmToPx(sizeMm.h) };
  const sheet = SHEETS[sheetId];
  const layout = computeSheetLayout(sheet.widthPx, sheet.heightPx, photoPx.w, photoPx.h, { maxCopies: copies > 0 ? copies : Infinity });
  const maxFit = layout.cols * layout.rows;
  const lowResolution = Boolean(crop && naturalSize.w > 0 && isLowResolution(crop.width, photoPx.w));
  const kbValid = Number.isFinite(maxKB) && maxKB >= 5 && maxKB <= 5000;
  const currentStep = !file ? 1 : result?.status === 'pass' || sheetDownloaded ? 3 : 2;

  const frameWidth = Math.min(280, availableWidth);
  const frameHeight = Math.round(frameWidth * (photoPx.h / photoPx.w));
  const cropFrame = frameHeight > 400
    ? { width: Math.round(frameWidth * (400 / frameHeight)), height: 400 }
    : { width: frameWidth, height: frameHeight };

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    event.target.value = '';
    void handleFile(selected);
  }

  async function handleFile(selected: File | null) {
    const validation = validateImageFile(selected);
    if (validation) {
      setError(validation);
      return;
    }
    setError('');
    setResult(null);
    setFailure(null);
    setFile(selected);
    trackEvent('upload_started', { tool: TOOL, file_type: fileTypeOf(selected), input_size_bucket: sizeBucket(selected!.size) });
    try {
      const previewBlob = isHeicFile(selected!) ? await decodeHeic(selected!) : selected!;
      const url = URL.createObjectURL(previewBlob);
      const image = new Image();
      image.onload = () => {
        setNaturalSize({ w: image.naturalWidth, h: image.naturalHeight });
        setPan({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
      };
      image.onerror = () => rejectUnreadableFile('This image could not be previewed. Try a JPG, PNG, HEIC, or WebP file.');
      image.src = url;
      setPreviewUrl(url);
    } catch (openError) {
      rejectUnreadableFile(openError instanceof Error && /HEIC/.test(openError.message) ? openError.message : 'This image could not be opened.');
    }
  }

  // Back to the upload area, so another file can be chosen straight away instead of a stuck preview.
  function rejectUnreadableFile(message: string) {
    setFile(null);
    setPreviewUrl('');
    setNaturalSize({ w: 0, h: 0 });
    setCrop(null);
    setError(message);
  }

  function nudge(dx: number, dy: number) {
    setPan((current) => clampCropPan({
      naturalSize,
      width: cropFrame.width,
      height: cropFrame.height,
      pan: { x: current.x + dx, y: current.y + dy },
      zoom,
    }));
    setResult(null);
  }

  function goToStep(step: number) {
    if (step === 0) {
      sizeSelectRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      sizeSelectRef.current?.focus({ preventScroll: true });
    } else {
      previewContainerRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  function renderPhoto(targetKB: number) {
    return processImage(file!, {
      crop: crop!,
      targetWidth: photoPx.w,
      targetHeight: photoPx.h,
      minKB: 0,
      maxKB: targetKB,
      rotation,
      brightness,
      contrast: 0,
    });
  }

  async function handleSinglePhoto() {
    if (!file || !crop || !sizeValid || !kbValid) return;
    setBusy('photo');
    setError('');
    setResult(null);
    setFailure(null);
    trackEvent('processing_started', { tool: TOOL, mode: 'photo' });
    try {
      const photo = await renderPhoto(maxKB);
      setResult(photo);
      if (photo.status === 'pass') {
        trackEvent('processing_completed', { tool: TOOL, mode: 'photo', output_size_bucket: sizeBucket(photo.blob.size) });
      } else {
        const errorType = photo.blob.size === 0 ? errorTypeOf(photo.error) : 'target_too_large';
        setFailure({ reason: errorType, result: photo, job: 'photo' });
        trackEvent('processing_failed', {
          tool: TOOL,
          mode: 'photo',
          error_type: errorType,
          file_type: fileTypeOf(file),
        });
      }
    } catch (photoError) {
      setFailure({ reason: errorTypeOf(photoError), result: null, job: 'photo' });
      trackEvent('processing_failed', { tool: TOOL, mode: 'photo', error_type: errorTypeOf(photoError), file_type: fileTypeOf(file) });
    } finally {
      setBusy('');
    }
  }

  async function handleSheet(format: 'jpg' | 'pdf') {
    if (!file || !crop || !sizeValid || layout.positions.length === 0) return;
    setBusy('sheet');
    setError('');
    setFailure(null);
    trackEvent('processing_started', { tool: TOOL, mode: `sheet_${format}` });
    try {
      const photo = await renderPhoto(5000);
      if (photo.blob.size === 0) throw new Error(photo.message);
      const bitmap = await createImageBitmap(photo.blob);
      const canvas = document.createElement('canvas');
      canvas.width = sheet.widthPx;
      canvas.height = sheet.heightPx;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Your browser could not create an image canvas.');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#BBBBBB';
      ctx.lineWidth = 1;
      for (const pos of layout.positions) {
        ctx.drawImage(bitmap, pos.x, pos.y, photoPx.w, photoPx.h);
        if (cutLines) ctx.strokeRect(pos.x - 0.5, pos.y - 0.5, photoPx.w + 1, photoPx.h + 1);
      }
      bitmap.close();
      const jpeg = await canvasToBlob(canvas, 0.92);
      canvas.width = 0;
      canvas.height = 0;

      if (format === 'jpg') {
        saveBlob(jpeg, smartFileName(`passport-sheet-${sheet.id}`, jpeg.size, 'jpg'));
      } else {
        const { PDFDocument } = await import('pdf-lib');
        const pdf = await PDFDocument.create();
        const image = await pdf.embedJpg(new Uint8Array(await jpeg.arrayBuffer()));
        const page = pdf.addPage([sheet.widthPt, sheet.heightPt]);
        page.drawImage(image, { x: 0, y: 0, width: sheet.widthPt, height: sheet.heightPt });
        const bytes = await pdf.save();
        const pdfBlob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
        saveBlob(pdfBlob, smartFileName(`passport-sheet-${sheet.id}`, pdfBlob.size, 'pdf'));
      }
      trackEvent('processing_completed', { tool: TOOL, mode: `sheet_${format}` });
      trackEvent('download_completed', { tool: TOOL, mode: `sheet_${format}` });
      setSheetDownloaded(true);
    } catch (sheetError) {
      setFailure({ reason: errorTypeOf(sheetError), result, job: format });
      trackEvent('processing_failed', {
        tool: TOOL,
        mode: `sheet_${format}`,
        error_type: errorTypeOf(sheetError),
        file_type: fileTypeOf(file),
      });
    } finally {
      setBusy('');
    }
  }

  function resetAll() {
    setFile(null);
    setPreviewUrl('');
    setNaturalSize({ w: 0, h: 0 });
    setCrop(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setBrightness(0);
    setResult(null);
    setError('');
    setFailure(null);
    setSheetDownloaded(false);
  }

  const failedWithoutOutput = result?.status === 'fail' && result.blob.size === 0;
  const errorNotice = failure && failure.result === result && !busy ? (
    <ProcessingErrorNotice
      reason={failure.reason}
      context={{ maxKB, width: photoPx.w, height: photoPx.h, kind: 'image' }}
      tool={TOOL}
      fileType={fileTypeOf(file)}
      // Resolved at render time so Retry always uses the current settings.
      onRetry={() => (failure.job === 'photo' ? handleSinglePhoto() : handleSheet(failure.job))}
    />
  ) : null;

  const ready = Boolean(file && crop && sizeValid) && !busy;
  const photoFileName = `passport-photo-${sizeMm.w}x${sizeMm.h}mm`;
  const shareFiles = useMemo(
    () => (result?.status === 'pass' ? [{ blob: result.blob, fileName: smartFileName(photoFileName, result.blob.size, 'jpg') }] : []),
    [result, photoFileName]
  );
  const checklist: ChecklistItem[] = result && !failedWithoutOutput ? [
    {
      label: 'Size',
      ok: result.width === photoPx.w && result.height === photoPx.h,
      detail: `${result.width}×${result.height}px = ${sizeMm.w}×${sizeMm.h} mm at ${PRINT_DPI} DPI.`,
    },
    {
      label: 'Resolution',
      ok: !lowResolution,
      detail: lowResolution ? 'The photo was enlarged to fit. Use a larger or less zoomed-in photo if it looks blurry.' : 'Enough detail for this size.',
    },
    {
      label: 'Head position',
      ok: null,
      detail: 'Make sure your hair top and chin sit near the crown and chin lines, with eyes near the eye line.',
    },
    ...(luminance && luminance.result === result ? [{
      label: 'Brightness',
      ok: brightnessVerdict(luminance.value) === 'ok',
      detail: brightnessVerdict(luminance.value) === 'dark'
        ? 'The photo looks dark. Raise Brightness or retake it in daylight.'
        : brightnessVerdict(luminance.value) === 'bright'
          ? 'The photo looks very bright. Lower Brightness so your face keeps detail.'
          : 'Not too dark or too bright.',
    }] : []),
    {
      label: 'File size',
      ok: result.sizeKB <= maxKB,
      detail: `${result.sizeKB}KB (limit ${maxKB}KB).`,
    },
    {
      label: 'Background',
      ok: null,
      detail: 'Should be plain and light. KbSnap does not change the background.',
    },
  ] : [];

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      <StepIndicator current={currentStep} onGo={goToStep} />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div ref={previewContainerRef} className="p-4 sm:p-6 lg:p-8">
          {!file ? (
            <div>
            <label
              className="flex min-h-72 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 text-center hover:border-blue-500 hover:bg-blue-50"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                void handleFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">Choose a photo</span>
              <span className="mt-1 text-sm font-medium text-gray-800">From your gallery or files</span>
              <span className="mt-2 text-sm text-gray-600">Front-facing, plain light background · JPG, PNG, HEIC, WebP</span>
              <input
                data-testid="tool-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <label className="mt-3 flex min-h-12 cursor-pointer items-center justify-center gap-2 border border-[#16213E] bg-white px-5 py-3 font-semibold text-[#16213E] hover:bg-gray-50 focus-within:ring-2 focus-within:ring-blue-600">
              <Camera size={20} aria-hidden="true" />
              Take a photo
              <input
                data-testid="camera-input"
                type="file"
                accept="image/*"
                capture="user"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <PhotoTips />
            </div>
          ) : naturalSize.w > 0 ? (
            <div className="flex w-full flex-col items-center overflow-hidden">
              <ImageCropper
                src={previewUrl}
                naturalSize={naturalSize}
                width={cropFrame.width}
                height={cropFrame.height}
                targetWidth={photoPx.w}
                targetHeight={photoPx.h}
                pan={pan}
                zoom={zoom}
                rotation={rotation}
                brightness={brightness}
                onPanChange={setPan}
                onZoomChange={setZoom}
                onChange={setCrop}
                onReset={() => { setPan({ x: 0, y: 0 }); setZoom(1); setRotation(0); }}
                onRotate={() => { setRotation((r) => (r + 90) % 360); setResult(null); }}
                overlay={showGuides ? <FaceGuideOverlay width={cropFrame.width} height={cropFrame.height} /> : null}
              />
              <div className="mt-2 grid w-full max-w-[280px] grid-cols-[1fr_auto] items-start gap-3">
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => { setRotation((r) => (r + 270) % 360); setResult(null); }}
                    className="min-h-11 w-full border border-gray-300 bg-white px-3 py-2 text-sm font-semibold hover:bg-gray-50"
                  >
                    ↺ Rotate left
                  </button>
                  <div className="grid grid-cols-4 gap-1" role="group" aria-label="Move photo">
                    {([
                      { label: 'Move photo up', Icon: ArrowUp, dx: 0, dy: -NUDGE_PX },
                      { label: 'Move photo down', Icon: ArrowDown, dx: 0, dy: NUDGE_PX },
                      { label: 'Move photo left', Icon: ArrowLeft, dx: -NUDGE_PX, dy: 0 },
                      { label: 'Move photo right', Icon: ArrowRight, dx: NUDGE_PX, dy: 0 },
                    ] as const).map(({ label, Icon, dx, dy }) => (
                      <button
                        key={label}
                        type="button"
                        aria-label={label}
                        title={label}
                        onClick={() => nudge(dx, dy)}
                        className="flex min-h-11 items-center justify-center border border-gray-300 bg-white hover:bg-gray-50"
                      >
                        <Icon size={18} aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={showGuides} onChange={(event) => setShowGuides(event.target.checked)} />
                    Show face guides
                  </label>
                </div>
                {crop && (
                  <CropPreview
                    src={previewUrl}
                    naturalSize={naturalSize}
                    crop={crop}
                    rotation={rotation}
                    brightness={brightness}
                    width={72}
                    height={Math.round((72 * photoPx.h) / photoPx.w)}
                  />
                )}
              </div>
              <p className="mt-3 max-w-sm text-center text-xs text-gray-600">
                Zoom and drag so your head and the top of your shoulders fill the frame, with a little space above your hair.
                {showGuides && ' Line up the top of your head, eyes and chin with the guides.'}
              </p>
              {lowResolution && (
                <p role="status" data-testid="low-resolution-warning" className="mt-2 max-w-sm text-center text-sm font-medium text-amber-800">
                  This photo is small for the chosen size. The result may look blurry.
                </p>
              )}
            </div>
          ) : (
            <div className="flex min-h-72 items-center justify-center text-gray-600">Preparing preview...</div>
          )}

          {error && <p role="alert" data-testid="tool-error" className="mt-4 text-sm font-medium text-red-700">{error}</p>}
          {(!result || result.status === 'pass') && errorNotice}

          {result && (
            <div className="mt-6 border-t border-gray-200 pt-6" data-testid="tool-result">
              <PassFailSeal
                status={result.status}
                message={result.status === 'pass' ? 'Ready to download' : 'Target not reached'}
                details={failedWithoutOutput ? undefined : result.message}
              />
              {!failedWithoutOutput && (
                <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-gray-500">Print size</dt>
                    <dd className="mt-1 font-semibold">{sizeMm.w}×{sizeMm.h} mm · {PRINT_DPI} DPI</dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">Dimensions</dt>
                    <dd className="mt-1 font-semibold">{result.width} × {result.height}px</dd>
                  </div>
                  <div>
                    <dt className="text-gray-500">Actual size</dt>
                    <dd className="mt-1 font-semibold">{result.sizeKB}KB</dd>
                  </div>
                </dl>
              )}
              {result.status !== 'pass' && errorNotice}
              {result.status === 'pass' && file && <ResultPreview originalSize={file.size} output={result.blob} alt="Preview of your passport photo" />}
              {result.status === 'pass' && (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={() => {
                    saveBlob(result.blob, smartFileName(photoFileName, result.blob.size, 'jpg'));
                    trackEvent('download_completed', { tool: TOOL, mode: 'photo' });
                    setDownloadedResult(result);
                  }}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Download size={18} aria-hidden="true" />
                  Download JPG
                </button>
              )}
              {result.status === 'pass' && <ShareFileButton files={shareFiles} tool={TOOL} onShared={() => setDownloadedResult(result)} />}
              {checklist.length > 0 && <PassportChecklist items={checklist} />}
              <DownloadFeedback visible={downloadedResult === result} tool={TOOL} />
              {result.status === 'pass' && <ResultNextSteps from={TOOL} steps={PASSPORT_NEXT_STEPS} />}
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center gap-3">
            <FileImage className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Photo size</h2>
          </div>

          <label className="block text-sm font-medium">
            Size
            <select ref={sizeSelectRef} value={presetId} onChange={(event) => { setPresetId(event.target.value); setResult(null); }} className="mt-1">
              {PHOTO_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              <option value="custom">Custom size (mm, cm or inch)</option>
            </select>
          </label>

          {!preset && (
            <>
              <label className="mt-3 block text-sm font-medium">
                Unit
                <select value={unit} onChange={(event) => setUnit(event.target.value as LengthUnit)} className="mt-1">
                  {(Object.keys(UNIT_LABELS) as LengthUnit[]).map((u) => <option key={u} value={u}>{UNIT_LABELS[u]}</option>)}
                </select>
              </label>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="text-sm font-medium">
                  Width ({UNIT_LABELS[unit]})
                  <input type="number" inputMode="decimal" min={fromMm(10, unit)} max={fromMm(100, unit)} step={unit === 'mm' ? 0.5 : unit === 'cm' ? 0.05 : 0.01} value={fromMm(customMm.w, unit)} onChange={(event) => { setCustomMm({ ...customMm, w: toMm(Number(event.target.value), unit) }); setResult(null); }} className="mt-1" />
                </label>
                <label className="text-sm font-medium">
                  Height ({UNIT_LABELS[unit]})
                  <input type="number" inputMode="decimal" min={fromMm(10, unit)} max={fromMm(150, unit)} step={unit === 'mm' ? 0.5 : unit === 'cm' ? 0.05 : 0.01} value={fromMm(customMm.h, unit)} onChange={(event) => { setCustomMm({ ...customMm, h: toMm(Number(event.target.value), unit) }); setResult(null); }} className="mt-1" />
                </label>
              </div>
              {!sizeValid && (
                <p className="mt-2 text-xs font-medium text-red-700" data-testid="custom-size-error">
                  Use a width of {fromMm(10, unit)}–{fromMm(100, unit)} {UNIT_LABELS[unit]} and a height of {fromMm(10, unit)}–{fromMm(150, unit)} {UNIT_LABELS[unit]}.
                </p>
              )}
            </>
          )}
          <p className="mt-2 text-xs text-gray-600" data-testid="photo-pixels">{photoPx.w}×{photoPx.h}px at 300 DPI</p>

          <label className="mt-4 block text-sm font-medium">
            <span className="flex justify-between"><span>Brightness</span><span>{brightness}</span></span>
            <input type="range" min="-100" max="100" value={brightness} onChange={(event) => { setBrightness(Number(event.target.value)); setResult(null); }} className="mt-2 w-full accent-blue-700" />
          </label>

          <div className="mt-6 border-t border-gray-200 pt-6">
            <h3 className="text-sm font-bold">Digital photo (for upload)</h3>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {QUICK_KB.map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => { setMaxKB(kb); setCustomKB(false); setResult(null); }}
                  aria-pressed={!customKB && maxKB === kb}
                  className={`min-h-11 border px-1 text-sm font-semibold ${!customKB && maxKB === kb ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white text-gray-800 hover:border-blue-500'}`}
                >
                  {kb}KB
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setCustomKB(true); setResult(null); }}
                aria-pressed={customKB}
                className={`min-h-11 border px-1 text-sm font-semibold ${customKB ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white text-gray-800 hover:border-blue-500'}`}
              >
                Custom
              </button>
            </div>
            {customKB && (
              <label className="mt-3 block text-sm font-medium">
                Maximum file size (KB)
                <input
                  type="number"
                  inputMode="numeric"
                  min="5"
                  max="5000"
                  value={Number.isFinite(maxKB) ? maxKB : ''}
                  onChange={(event) => { setMaxKB(event.target.value === '' ? NaN : Number(event.target.value)); setResult(null); }}
                  className="mt-1"
                />
                {!kbValid && <span className="mt-1 block text-xs text-red-700">Enter a size from 5 to 5000 KB.</span>}
              </label>
            )}
            <p className="mt-2 text-xs text-gray-600">
              Need exact exam sizes in KB? Use <Link href="/tools/resize-image-to-kb" className="font-semibold text-blue-700 underline">Resize image to KB</Link>.
            </p>
            <button
              ref={createButtonRef}
              type="button"
              onClick={handleSinglePhoto}
              disabled={!ready || !kbValid}
              className="mt-3 min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {busy === 'photo' ? 'Processing...' : kbValid ? `Create photo (max ${maxKB}KB)` : 'Create photo'}
            </button>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-6">
            <h3 className="flex items-center gap-2 text-sm font-bold"><Printer size={16} aria-hidden="true" /> Print sheet</h3>
            <label className="mt-3 block text-sm font-medium">
              Paper
              <select value={sheetId} onChange={(event) => setSheetId(event.target.value as SheetId)} className="mt-1">
                {Object.values(SHEETS).map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            <label className="mt-3 block text-sm font-medium">
              Copies
              <select value={copies} onChange={(event) => setCopies(Number(event.target.value))} className="mt-1">
                <option value={0}>Fill the sheet ({maxFit})</option>
                {COPY_OPTIONS.filter((n) => n < maxFit).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <label className="mt-3 flex items-center gap-3 text-sm font-medium">
              <input type="checkbox" checked={cutLines} onChange={(event) => setCutLines(event.target.checked)} />
              Light cutting guides
            </label>
            <p className="mt-2 text-xs text-gray-600" data-testid="sheet-summary">
              {layout.positions.length} photo{layout.positions.length === 1 ? '' : 's'} on {sheet.label}. Print at 100% / actual size.
            </p>
            {sizeValid && layout.positions.length > 0 && (
              <SheetPreview
                sheetWidth={sheet.widthPx}
                sheetHeight={sheet.heightPx}
                photoWidth={photoPx.w}
                photoHeight={photoPx.h}
                positions={layout.positions}
                cutLines={cutLines}
                label={sheet.label}
              />
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => handleSheet('jpg')} disabled={!ready || layout.positions.length === 0} className="min-h-11 border border-blue-700 bg-white px-3 font-semibold text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400">
                Sheet JPG
              </button>
              <button type="button" onClick={() => handleSheet('pdf')} disabled={!ready || layout.positions.length === 0} className="min-h-11 border border-blue-700 bg-white px-3 font-semibold text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400">
                Sheet PDF
              </button>
            </div>
            {busy === 'sheet' && <p className="mt-2 text-xs text-gray-600" data-testid="tool-progress">Creating print sheet...</p>}
            <DownloadFeedback visible={sheetDownloaded && busy !== 'sheet'} tool={TOOL} />
          </div>

          <button
            type="button"
            onClick={resetAll}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-800 hover:bg-gray-100"
          >
            <RotateCcw size={17} aria-hidden="true" />
            Start over
          </button>

          <p className="mt-5 text-xs leading-relaxed text-gray-500">
            Processing stays in this browser. Your photo is not uploaded.
          </p>
        </aside>
      </div>
      <MobileActionBar
        active={Boolean(file) && !result}
        targetRef={createButtonRef}
        label={busy === 'photo' ? 'Processing...' : kbValid ? `Create photo (max ${maxKB}KB)` : 'Create photo'}
        disabled={!ready || !kbValid}
        onAction={handleSinglePhoto}
      />
    </div>
  );
}
