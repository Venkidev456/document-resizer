'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileImage, RotateCcw, Upload } from 'lucide-react';
import ImageCropper, { type CropArea } from './ImageCropper';
import PassFailSeal from './PassFailSeal';
import { downloadBlob } from '@/lib/download';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ResultNextSteps, { EXAM_NEXT_STEPS, type NextStep } from './ResultNextSteps';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import ResultPreview from './tool-ui/ResultPreview';
import PdfPagePreview from './tool-ui/PdfPagePreview';
import SpecChecklist from './tool-ui/SpecChecklist';
import SignatureFillNotice from './tool-ui/SignatureFillNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import MobileActionBar from './tool-ui/MobileActionBar';
import ShareFileButton from './tool-ui/ShareFileButton';
import ToolProgress from './tool-ui/ToolProgress';
import { smartFileName } from '@/lib/fileNames';
import type { SpecRules } from '@/lib/specChecks';
import {
  decodeHeic,
  isHeicFile,
  processImage,
  processImageToPdf,
  validateImageFile,
  type ProcessResult,
} from '@/processing/processingEngine';
import { getPhotoArea, type NameDateOverlay, type OverlayPlacement } from '@/processing/nameDateOverlay';
import { errorTypeOf, fileTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';
import SizePresetSync from './SizePresetSync';
import type { SizePresetConfig } from '@/lib/sizePreset';

interface ToolTarget {
  width: number;
  height: number;
  targetKB: number;
}

interface ToolPreset extends ToolTarget {
  label: string;
}

export interface SpecCheckConfig {
  rules: SpecRules;
  /** e.g. "SSC CGL photo". */
  ruleSource: string;
  verified: boolean;
  exam: string;
}

interface SingleDocumentToolProps {
  initialTarget: ToolTarget;
  quickTargets?: number[];
  presets?: ToolPreset[];
  preserveOriginalDimensions?: boolean;
  enableSignatureCleanup?: boolean;
  cleanupDefaultOn?: boolean;
  outputFormat?: 'jpg' | 'pdf';
  downloadName: string;
  minTargetKB?: number;
  /** Shows name / date-of-photo inputs that are printed on the output. */
  nameDateOverlay?: boolean;
  overlayDefaultOn?: boolean;
  /** GA4 `tool` parameter. */
  analyticsTool?: string;
  /** Links shown after a successful result. */
  nextSteps?: NextStep[];
  /** Exam preset rules to tick off against the finished file. */
  specCheck?: SpecCheckConfig;
  /** Accept `?size=` / `?min=` from the URL, limited to these values. */
  urlPreset?: SizePresetConfig;
}

function todayInputValue(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const EMPTY_SIZE = { w: 0, h: 0 };
const MAX_SIDE = 4000;

export default function SingleDocumentTool({
  initialTarget,
  quickTargets = [],
  presets = [],
  preserveOriginalDimensions = false,
  enableSignatureCleanup = false,
  cleanupDefaultOn = enableSignatureCleanup,
  outputFormat = 'jpg',
  downloadName,
  minTargetKB: initialMinKB = 0,
  nameDateOverlay = false,
  overlayDefaultOn = false,
  analyticsTool = 'resize-image',
  nextSteps = EXAM_NEXT_STEPS,
  specCheck,
  urlPreset,
}: SingleDocumentToolProps) {
  const [minTargetKB, setMinTargetKB] = useState(initialMinKB);
  const [isHydrated, setIsHydrated] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [naturalSize, setNaturalSize] = useState(EMPTY_SIZE);
  const [crop, setCrop] = useState<CropArea | null>(null);
  const [width, setWidth] = useState<number | ''>(initialTarget.width);
  const [height, setHeight] = useState<number | ''>(initialTarget.height);
  const [targetKB, setTargetKB] = useState<number | ''>(initialTarget.targetKB);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [mirrored, setMirrored] = useState(false);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [cleanupEnabled, setCleanupEnabled] = useState(cleanupDefaultOn);
  const [cleanupThreshold, setCleanupThreshold] = useState(235);
  const [overlayEnabled, setOverlayEnabled] = useState(nameDateOverlay && overlayDefaultOn);
  const [overlayName, setOverlayName] = useState('');
  const [overlayDate, setOverlayDate] = useState('');
  const [overlayPlacement, setOverlayPlacement] = useState<OverlayPlacement>('below');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessResult | null>(null);
  // Tied to the result it explains, so changing a setting (which clears the result) also clears a target failure.
  const [failure, setFailure] = useState<{ reason: string; result: ProcessResult | null } | null>(null);
  const [downloadedResult, setDownloadedResult] = useState<ProcessResult | null>(null);
  const downloadRef = useRevealDownload(result?.status === 'pass');
  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const [availableWidth, setAvailableWidth] = useState(300);

  useEffect(() => setIsHydrated(true), []);
  useEffect(() => {
    trackEvent('tool_view', { tool: analyticsTool, document: downloadName });
    // Once per mounted tool.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Set on the client so the server-rendered HTML doesn't depend on the server's clock.
  useEffect(() => setOverlayDate(todayInputValue()), []);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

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

  const widthValue = width === '' ? 0 : width;
  const heightValue = height === '' ? 0 : height;
  const keepsOriginalShape = naturalSize.w > 0 && heightValue > 0
    && Math.abs(widthValue / heightValue - naturalSize.w / naturalSize.h) < 0.02;
  const targetKBValue = targetKB === '' ? 0 : targetKB;

  const targetIsValid = widthValue >= 10 && widthValue <= MAX_SIDE
    && heightValue >= 10 && heightValue <= MAX_SIDE
    && targetKBValue >= 1 && targetKBValue <= 10_000;

  const overlay: NameDateOverlay | null = nameDateOverlay && overlayEnabled
    ? { name: overlayName, date: overlayDate, placement: overlayPlacement }
    : null;
  const photoHeight = getPhotoArea(widthValue, heightValue, overlay).height;

  const cropFrame = (() => {
    const baseWidth = Math.min(300, availableWidth);
    const naturalHeight = baseWidth * (photoHeight / Math.max(widthValue, 1));
    const scale = naturalHeight > 440 ? 440 / naturalHeight : 1;
    return {
      width: Math.max(120, Math.round(baseWidth * scale)),
      height: Math.max(80, Math.round(naturalHeight * scale)),
    };
  })();

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;
    event.target.value = '';
    void handleFile(selectedFile);
  }

  async function handleFile(selectedFile: File | null) {
    const validationError = validateImageFile(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setResult(null);
    setFailure(null);
    setFile(selectedFile);
    trackEvent('upload_started', {
      tool: analyticsTool,
      document: downloadName,
      file_type: fileTypeOf(selectedFile),
      input_size_bucket: sizeBucket(selectedFile!.size),
    });

    try {
      const previewBlob = isHeicFile(selectedFile!)
        ? await decodeHeic(selectedFile!)
        : selectedFile!;
      const nextPreviewUrl = URL.createObjectURL(previewBlob);
      const image = new Image();
      image.onload = () => {
        const nextSize = { w: image.naturalWidth, h: image.naturalHeight };
        setNaturalSize(nextSize);
        if (preserveOriginalDimensions) {
          // Phone photos above 4000px (48MP+) would otherwise leave the size fields invalid.
          const scale = Math.min(1, MAX_SIDE / Math.max(nextSize.w, nextSize.h));
          setWidth(Math.max(10, Math.round(nextSize.w * scale)));
          setHeight(Math.max(10, Math.round(nextSize.h * scale)));
        }
        setPan({ x: 0, y: 0 });
        setZoom(1);
        setRotation(0);
        setMirrored(false);
      };
      image.onerror = () => rejectUnreadableFile('This image could not be previewed. Try a JPG, PNG, HEIC, or WebP file.');
      image.src = nextPreviewUrl;
      setPreviewUrl(nextPreviewUrl);
    } catch (previewError) {
      rejectUnreadableFile(previewError instanceof Error ? previewError.message : 'This image could not be opened.');
    }
  }

  // Back to the upload area, so another file can be chosen straight away instead of a stuck preview.
  function rejectUnreadableFile(message: string) {
    setFile(null);
    setPreviewUrl('');
    setNaturalSize(EMPTY_SIZE);
    setCrop(null);
    setError(message);
  }

  function resetAdjustments() {
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setMirrored(false);
    setBrightness(0);
    setContrast(0);
    setResult(null);
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: analyticsTool, document: downloadName });
    setFile(null);
    setPreviewUrl('');
    setNaturalSize(EMPTY_SIZE);
    setCrop(null);
    setResult(null);
    setError('');
    setFailure(null);
    setWidth(initialTarget.width);
    setHeight(initialTarget.height);
    setTargetKB(initialTarget.targetKB);
    resetAdjustments();
  }

  async function handleProcess() {
    if (!file || !crop || !targetIsValid) return;
    setIsProcessing(true);
    setError('');
    setResult(null);
    setFailure(null);
    const minKB = minTargetKB < targetKBValue ? minTargetKB : 0;
    const failureParams = { tool: analyticsTool, document: downloadName, file_type: fileTypeOf(file) };
    trackEvent('processing_started', { tool: analyticsTool, document: downloadName, output: outputFormat });

    try {
      const process = outputFormat === 'pdf' ? processImageToPdf : processImage;
      const processed = await process(file, {
        crop,
        targetWidth: widthValue,
        targetHeight: heightValue,
        minKB,
        maxKB: targetKBValue,
        rotation,
        mirror: mirrored,
        brightness,
        contrast,
        cleanupEnabled,
        cleanupThreshold,
        overlay,
        // KB pages keep the photo's own shape, so shrinking it to hit the KB limit is better than failing.
        fitByDownscaling: preserveOriginalDimensions && keepsOriginalShape,
      });

      setResult(processed);
      if (processed.status === 'pass') {
        trackEvent('processing_completed', { tool: analyticsTool, document: downloadName, output_size_bucket: sizeBucket(processed.blob.size) });
      } else {
        const errorType = processed.blob.size === 0
          ? errorTypeOf(processed.error)
          : processed.sizeKB > targetKBValue ? 'target_too_large' : 'target_too_small';
        setFailure({ reason: errorType, result: processed });
        trackEvent('processing_failed', { ...failureParams, error_type: errorType });
      }
    } catch (processError) {
      const errorType = errorTypeOf(processError);
      setFailure({ reason: errorType, result: null });
      trackEvent('processing_failed', { ...failureParams, error_type: errorType });
    } finally {
      setIsProcessing(false);
    }
  }

  const outputExtension = outputFormat === 'pdf' ? 'pdf' : 'jpg';

  function handleDownload() {
    if (!result || result.status !== 'pass' || result.blob.size === 0) return;
    downloadBlob(result.blob, smartFileName(downloadName, result.blob.size, outputExtension));
    trackEvent('download_completed', { tool: analyticsTool, document: downloadName });
    setDownloadedResult(result);
  }

  const shareFiles = useMemo(
    () => (result?.status === 'pass' && result.blob.size > 0
      ? [{ blob: result.blob, fileName: smartFileName(downloadName, result.blob.size, outputExtension) }]
      : []),
    [result, downloadName, outputExtension]
  );
  const actionLabel = isProcessing ? 'Processing...' : outputFormat === 'pdf' ? `Convert to ${targetKB}KB PDF` : `Resize to ${targetKB}KB max`;
  const canProcess = Boolean(file && crop && targetIsValid) && !isProcessing;

  const failedWithoutOutput = result?.status === 'fail' && result.blob.size === 0;
  const errorNotice = failure && failure.result === result && !isProcessing ? (
    <ProcessingErrorNotice
      reason={failure.reason}
      context={{
        maxKB: targetKBValue,
        minKB: minTargetKB < targetKBValue ? minTargetKB : 0,
        width: widthValue,
        height: heightValue,
        kind: 'image',
      }}
      tool={analyticsTool}
      fileType={fileTypeOf(file)}
      onRetry={handleProcess}
    />
  ) : null;

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      {urlPreset && (
        <SizePresetSync
          config={urlPreset}
          onPreset={({ size, min }) => {
            if (size !== null) setTargetKB(size);
            if (min !== null) setMinTargetKB(min);
            setResult(null);
          }}
        />
      )}
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div ref={previewContainerRef} className="p-4 sm:p-6 lg:p-8">
          {!file ? (
            <label
              className="flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                void handleFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">Choose an image</span>
              <span className="mt-2 text-sm text-gray-600">JPG, PNG, HEIC, or WebP up to 20MB</span>
              <input
                data-testid="tool-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          ) : naturalSize.w > 0 ? (
            <div className="flex w-full justify-center overflow-hidden">
              <ImageCropper
                src={previewUrl}
                naturalSize={naturalSize}
                width={cropFrame.width}
                height={cropFrame.height}
                targetWidth={widthValue}
                targetHeight={photoHeight}
                pan={pan}
                zoom={zoom}
                rotation={rotation}
                mirrored={mirrored}
                brightness={brightness}
                contrast={contrast}
                onPanChange={setPan}
                onZoomChange={setZoom}
                onChange={setCrop}
                onReset={resetAdjustments}
                onRotate={() => {
                  setRotation((current) => (current + 90) % 360);
                  setResult(null);
                }}
                // Mirroring a signature would make it unusable, so the signature tool doesn't offer it.
                onMirror={enableSignatureCleanup ? undefined : () => {
                  setMirrored((current) => !current);
                  setResult(null);
                }}
              />
            </div>
          ) : (
            <div className="flex min-h-72 items-center justify-center text-gray-600">Preparing preview...</div>
          )}

          {error && <p role="alert" className="mt-4 text-sm font-medium text-red-700">{error}</p>}
          {!result && errorNotice}
          {isProcessing && <ToolProgress label={outputFormat === 'pdf' ? 'Making your PDF...' : 'Resizing your image...'} />}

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
              {result.status === 'pass' && specCheck && (
                <SpecChecklist
                  output={result.blob}
                  rules={specCheck.rules}
                  ruleSource={specCheck.ruleSource}
                  verified={specCheck.verified}
                  tool={analyticsTool}
                  exam={specCheck.exam}
                  document={downloadName}
                />
              )}
              {result.status === 'pass' && enableSignatureCleanup && cleanupEnabled && outputFormat === 'jpg' && (
                <SignatureFillNotice output={result.blob} />
              )}
              {result.status === 'pass' && file && (
                <ResultPreview originalSize={file.size} output={result.blob} showImage={outputFormat !== 'pdf'} />
              )}
              {result.status === 'pass' && (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={handleDownload}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Download size={18} aria-hidden="true" />
                  Download {outputFormat === 'pdf' ? 'PDF' : 'JPG'}
                </button>
              )}
              {result.status === 'pass' && (
                <ShareFileButton files={shareFiles} tool={analyticsTool} onShared={() => setDownloadedResult(result)} />
              )}
              <DownloadFeedback visible={downloadedResult === result} tool={analyticsTool} exam={specCheck?.exam} />
              {result.status === 'pass' && outputFormat === 'pdf' && (
                <PdfPagePreview blob={result.blob} caption="Page 1 preview — check the text is readable" />
              )}
              {result.status === 'pass' && <ResultNextSteps from={analyticsTool} steps={nextSteps} />}
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:border-l lg:border-t-0">
          <div className="mb-6 flex items-center gap-3">
            <FileImage className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Output settings</h2>
          </div>

          {presets.length > 0 && (
            <div className="mb-6">
              <span className="mb-2 block text-sm font-medium">Common presets</span>
              <div className="space-y-2">
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setWidth(preset.width);
                      setHeight(preset.height);
                      setTargetKB(preset.targetKB);
                      setResult(null);
                    }}
                    className="min-h-11 w-full border border-gray-300 bg-white px-3 text-left text-sm font-semibold text-gray-800 hover:border-blue-500"
                  >
                    {preset.label}
                    <span className="ml-2 font-normal text-gray-500">{preset.width}×{preset.height}px · {preset.targetKB}KB max</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {quickTargets.length > 0 && (
            <div className="mb-6">
              <span className="mb-2 block text-sm font-medium">Quick target</span>
              <div className="grid grid-cols-3 gap-2">
                {quickTargets.map((quickTarget) => (
                  <button
                    key={quickTarget}
                    type="button"
                    onClick={() => {
                      setTargetKB(quickTarget);
                      setResult(null);
                    }}
                    className={`min-h-11 border px-2 text-sm font-semibold ${targetKB === quickTarget ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white text-gray-800 hover:border-blue-500'}`}
                    aria-pressed={targetKB === quickTarget}
                  >
                    {quickTarget}KB
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm font-medium">
              Width (px)
              <input
                name="width"
                type="number"
                min="10"
                max="4000"
                value={width}
                onChange={(event) => {
                  const rawValue = event.target.value;
                  setWidth(rawValue === '' ? '' : Number.isNaN(Number(rawValue)) ? '' : Number(rawValue));
                  setResult(null);
                }}
                className="mt-1"
              />
            </label>
            <label className="text-sm font-medium">
              Height (px)
              <input
                name="height"
                type="number"
                min="10"
                max="4000"
                value={height}
                onChange={(event) => {
                  const rawValue = event.target.value;
                  setHeight(rawValue === '' ? '' : Number.isNaN(Number(rawValue)) ? '' : Number(rawValue));
                  setResult(null);
                }}
                className="mt-1"
              />
            </label>
          </div>

          <label className="mt-4 block text-sm font-medium">
            Maximum file size (KB)
            <input
              name="targetKB"
              type="number"
              min="1"
              max="10000"
              value={targetKB}
              onChange={(event) => {
                const rawValue = event.target.value;
                setTargetKB(rawValue === '' ? '' : Number.isNaN(Number(rawValue)) ? '' : Number(rawValue));
                setResult(null);
              }}
              className="mt-1"
            />
          </label>
          {minTargetKB > 0 && minTargetKB < targetKBValue && (
            <p className="mt-2 text-xs text-gray-600" data-testid="min-kb-note">
              Minimum enforced: the file will be at least {minTargetKB}KB.
            </p>
          )}

          {!targetIsValid && (
            <p className="mt-2 text-xs text-red-700">Use dimensions from 10–4000px and a target from 1–10,000KB.</p>
          )}

          <div className="mt-6 space-y-4 border-t border-gray-200 pt-6">
            <label className="block text-sm font-medium">
              <span className="flex justify-between"><span>Brightness</span><span>{brightness}</span></span>
              <input type="range" min="-100" max="100" value={brightness} onChange={(event) => { setBrightness(Number(event.target.value)); setResult(null); }} className="mt-2 w-full accent-blue-700" />
            </label>
            <label className="block text-sm font-medium">
              <span className="flex justify-between"><span>Contrast</span><span>{contrast}</span></span>
              <input type="range" min="-100" max="100" value={contrast} onChange={(event) => { setContrast(Number(event.target.value)); setResult(null); }} className="mt-2 w-full accent-blue-700" />
            </label>
          </div>

          {enableSignatureCleanup && (
            <div className="mt-6 border-t border-gray-200 pt-6">
              <label className="flex items-center gap-3 text-sm font-medium">
                <input type="checkbox" checked={cleanupEnabled} onChange={(event) => { setCleanupEnabled(event.target.checked); setResult(null); }} />
                Clean paper background
              </label>
              {cleanupEnabled && (
                <label className="mt-4 block text-sm font-medium">
                  <span className="flex justify-between"><span>Cleanup threshold</span><span>{cleanupThreshold}</span></span>
                  <input type="range" min="180" max="250" value={cleanupThreshold} onChange={(event) => { setCleanupThreshold(Number(event.target.value)); setResult(null); }} className="mt-2 w-full accent-blue-700" />
                </label>
              )}
            </div>
          )}

          {nameDateOverlay && (
            <fieldset className="mt-6 border-t border-gray-200 pt-6" data-testid="name-date-controls">
              <legend className="sr-only">Name and date on photo</legend>
              <label className="flex items-center gap-3 text-sm font-medium">
                <input type="checkbox" checked={overlayEnabled} onChange={(event) => { setOverlayEnabled(event.target.checked); setResult(null); }} />
                Print name &amp; date on photo
              </label>
              {overlayEnabled && (
                <div className="mt-4 space-y-3">
                  <label className="block text-sm font-medium">
                    Name
                    <input type="text" value={overlayName} maxLength={40} onChange={(event) => { setOverlayName(event.target.value); setResult(null); }} placeholder="Your name" className="mt-1" />
                  </label>
                  <label className="block text-sm font-medium">
                    Date of photo
                    <input type="date" value={overlayDate} onChange={(event) => { setOverlayDate(event.target.value); setResult(null); }} className="mt-1" />
                  </label>
                  <label className="block text-sm font-medium">
                    Position
                    <select value={overlayPlacement} onChange={(event) => { setOverlayPlacement(event.target.value as OverlayPlacement); setResult(null); }} className="mt-1">
                      <option value="below">White strip below the photo</option>
                      <option value="overlay">Over the bottom of the photo</option>
                    </select>
                  </label>
                  <p className="text-xs text-gray-600">Printed as NAME and DOP: DD/MM/YYYY. Leave a field empty to skip it.</p>
                </div>
              )}
            </fieldset>
          )}

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleProcess}
              disabled={!canProcess}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {actionLabel}
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 border border-gray-300 bg-white px-5 py-3 font-semibold text-gray-800 hover:bg-gray-100"
            >
              <RotateCcw size={17} aria-hidden="true" />
              Start over
            </button>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-gray-500">
            Processing stays in this browser. The image is not uploaded to KbSnap.
          </p>
        </aside>
      </div>
      <MobileActionBar
        active={Boolean(file) && !result}
        targetRef={actionRef}
        label={actionLabel}
        status={targetIsValid ? `${widthValue} × ${heightValue}px · up to ${targetKBValue}KB` : 'Check the size settings'}
        disabled={!canProcess}
        onAction={handleProcess}
      />
    </div>
  );
}