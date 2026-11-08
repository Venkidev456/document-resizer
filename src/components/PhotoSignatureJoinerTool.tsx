'use client';

import { useEffect, useState } from 'react';
import { Download, ImagePlus, PenLine, RotateCcw } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import PassFailSeal from './PassFailSeal';
import { downloadBlob } from '@/lib/download';
import ResultNextSteps from './ResultNextSteps';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import EnlargeableImage from './tool-ui/ZoomableImage';
import ResultPreview from './tool-ui/ResultPreview';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import { smartFileName } from '@/lib/fileNames';
import { errorTypeOf, fileTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';
import { decodeHeic, isHeicFile, validateImageFile, type ProcessResult } from '@/processing/processingEngine';
import { joinPhotoAndSignature, type JoinLayout } from '@/processing/photoSignatureJoin';

const TOOL = 'photo-signature-joiner';
const JOINER_NEXT_STEPS = [
  { href: '/tools/compress-pdf', label: 'Compress a certificate PDF' },
  { href: '/tools/jpg-to-pdf', label: 'Convert a document photo to PDF' },
  { href: '/tools/add-name-date-on-photo', label: 'Add name and date on a photo' },
];
const ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif';

const PRESETS: { label: string; width: number; height: number; layout: JoinLayout; maxKB: number }[] = [
  { label: 'Photo above signature', width: 350, height: 450, layout: 'stacked', maxKB: 50 },
  { label: 'Small stacked', width: 200, height: 300, layout: 'stacked', maxKB: 30 },
  { label: 'Side by side', width: 600, height: 300, layout: 'side-by-side', maxKB: 50 },
];

interface Slot {
  file: File | null;
  preview: string;
}

const EMPTY: Slot = { file: null, preview: '' };

export default function PhotoSignatureJoinerTool() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [photo, setPhoto] = useState<Slot>(EMPTY);
  const [signature, setSignature] = useState<Slot>(EMPTY);
  const [width, setWidth] = useState(350);
  const [height, setHeight] = useState(450);
  const [layout, setLayout] = useState<JoinLayout>('stacked');
  const [photoShare, setPhotoShare] = useState(75);
  const [maxKB, setMaxKB] = useState(50);
  const [border, setBorder] = useState(false);
  const [cleanup, setCleanup] = useState(true);
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessResult | null>(null);
  // Tied to the result it explains, so changing a setting (which clears the result) also clears a target failure.
  const [failure, setFailure] = useState<{ reason: string; result: ProcessResult | null } | null>(null);
  const [downloadedResult, setDownloadedResult] = useState<ProcessResult | null>(null);
  const downloadRef = useRevealDownload(result?.status === 'pass');
  const [resultUrl, setResultUrl] = useState('');

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: TOOL });
  }, []);
  useEffect(() => () => { if (photo.preview) URL.revokeObjectURL(photo.preview); }, [photo.preview]);
  useEffect(() => () => { if (signature.preview) URL.revokeObjectURL(signature.preview); }, [signature.preview]);
  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

  const settingsValid = width >= 50 && width <= 3000 && height >= 50 && height <= 3000 && maxKB >= 5 && maxKB <= 5000;

  function clearResult() {
    setResult(null);
    setResultUrl('');
  }

  function pick(event: React.ChangeEvent<HTMLInputElement>, setSlot: (slot: Slot) => void) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    void pickFile(file, setSlot);
  }

  async function pickFile(file: File | null, setSlot: (slot: Slot) => void) {
    const validation = validateImageFile(file);
    if (validation) {
      setError(validation);
      return;
    }
    setError('');
    clearResult();
    setFailure(null);
    try {
      trackEvent('upload_started', { tool: TOOL, file_type: fileTypeOf(file), input_size_bucket: sizeBucket(file!.size) });
      const previewBlob = isHeicFile(file!) ? await decodeHeic(file!) : file!;
      // A renamed or damaged file passes the type check but can't be drawn; catch it now, not at Join.
      (await createImageBitmap(previewBlob)).close();
      setSlot({ file, preview: URL.createObjectURL(previewBlob) });
    } catch (openError) {
      setError(openError instanceof Error && /HEIC/.test(openError.message)
        ? `${file!.name}: ${openError.message}`
        : `${file!.name} could not be opened. Try a JPG or PNG image.`);
    }
  }

  async function handleJoin() {
    if (!photo.file || !signature.file || !settingsValid) return;
    setIsProcessing(true);
    setError('');
    clearResult();
    setFailure(null);
    trackEvent('processing_started', { tool: TOOL, layout });
    const fileTypes = `${fileTypeOf(photo.file)},${fileTypeOf(signature.file)}`;
    try {
      const joined = await joinPhotoAndSignature(photo.file, signature.file, {
        width,
        height,
        layout,
        photoShare: photoShare / 100,
        gap: Math.round((layout === 'stacked' ? height : width) * 0.02),
        border,
        maxKB,
        cleanupSignature: cleanup,
      });
      setResult(joined);
      if (joined.blob.size > 0) setResultUrl(URL.createObjectURL(joined.blob));
      if (joined.status === 'pass') {
        trackEvent('processing_completed', { tool: TOOL, output_size_bucket: sizeBucket(joined.blob.size) });
      } else {
        const errorType = joined.blob.size === 0 ? errorTypeOf(joined.error) : 'target_too_large';
        setFailure({ reason: errorType, result: joined });
        trackEvent('processing_failed', {
          tool: TOOL,
          error_type: errorType,
          file_type: fileTypes,
        });
      }
    } catch (joinError) {
      setFailure({ reason: errorTypeOf(joinError), result: null });
      trackEvent('processing_failed', { tool: TOOL, error_type: errorTypeOf(joinError), file_type: fileTypes });
    } finally {
      setIsProcessing(false);
    }
  }

  function handleDownload() {
    if (!result || result.status !== 'pass') return;
    downloadBlob(result.blob, smartFileName('photo-signature', result.blob.size, 'jpg'));
    trackEvent('download_completed', { tool: TOOL });
    setDownloadedResult(result);
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: TOOL });
    setPhoto(EMPTY);
    setSignature(EMPTY);
    setError('');
    clearResult();
    setFailure(null);
  }

  const failedWithoutOutput = result?.status === 'fail' && result.blob.size === 0;
  const errorNotice = failure && failure.result === result && !isProcessing ? (
    <ProcessingErrorNotice
      reason={failure.reason}
      context={{ maxKB, width, height, kind: 'image' }}
      tool={TOOL}
      fileType={`${fileTypeOf(photo.file)},${fileTypeOf(signature.file)}`}
      onRetry={handleJoin}
    />
  ) : null;

  const slots = [
    { key: 'photo', label: 'Photo', hint: 'Passport-style photo', icon: ImagePlus, slot: photo, set: setPhoto },
    { key: 'signature', label: 'Signature', hint: 'Signature on white paper', icon: PenLine, slot: signature, set: setSignature },
  ] as const;

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            {slots.map(({ key, label, hint, icon: Icon, slot, set }) => (
              <label
                key={key}
                className="flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 p-4 text-center hover:border-blue-500 hover:bg-blue-50"
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  void pickFile(event.dataTransfer.files?.[0] ?? null, set);
                }}
              >
                {slot.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={slot.preview} alt={`${label} preview`} className="max-h-40 max-w-full object-contain" />
                ) : (
                  <Icon className="mb-3 text-blue-600" size={32} aria-hidden="true" />
                )}
                <span className="mt-2 font-semibold text-gray-900">{slot.file ? `Change ${label.toLowerCase()}` : `Add ${label.toLowerCase()}`}</span>
                <span className="mt-1 text-xs text-gray-600">{slot.file ? slot.file.name : hint}</span>
                <input
                  data-testid={`${key}-input`}
                  type="file"
                  accept={ACCEPT}
                  onChange={(event) => pick(event, set)}
                  className="sr-only"
                />
              </label>
            ))}
          </div>

          {error && <p role="alert" data-testid="tool-error" className="mt-4 text-sm font-medium text-red-700">{error}</p>}
          {!result && errorNotice}

          {result && (
            <div className="mt-6 border-t border-gray-200 pt-6" data-testid="tool-result">
              <PassFailSeal
                status={result.status}
                message={result.status === 'pass' ? 'Ready to download' : 'Target not reached'}
                details={failedWithoutOutput ? undefined : result.message}
              />
              {resultUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <EnlargeableImage src={resultUrl} alt="Combined photo and signature" className="mt-5 max-h-80 border border-gray-200" />
              )}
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
              {result.status === 'pass' && photo.file && signature.file && (
                <ResultPreview originalSize={photo.file.size + signature.file.size} output={result.blob} showImage={false} />
              )}
              {result.status === 'pass' && (
                <button
                  ref={downloadRef}
                  type="button"
                  onClick={handleDownload}
                  className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                >
                  <Download size={18} aria-hidden="true" />
                  Download JPG
                </button>
              )}
              <DownloadFeedback visible={downloadedResult === result} tool={TOOL} />
              {result.status === 'pass' && <ResultNextSteps from={TOOL} steps={JOINER_NEXT_STEPS} />}
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:border-l lg:border-t-0">
          <h2 className="mb-5 text-lg font-bold">Output settings</h2>

          <div className="mb-6 space-y-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setWidth(preset.width);
                  setHeight(preset.height);
                  setLayout(preset.layout);
                  setMaxKB(preset.maxKB);
                  clearResult();
                }}
                className="min-h-10 w-full border border-gray-300 bg-white px-3 text-left text-sm font-semibold text-gray-800 hover:border-blue-500"
              >
                {preset.label}
                <span className="ml-2 font-normal text-gray-500">{preset.width}×{preset.height}px · {preset.maxKB}KB</span>
              </button>
            ))}
          </div>

          <label className="block text-sm font-medium">
            Layout
            <select value={layout} onChange={(event) => { setLayout(event.target.value as JoinLayout); clearResult(); }} className="mt-1">
              <option value="stacked">Photo above signature</option>
              <option value="side-by-side">Photo beside signature</option>
            </select>
          </label>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-sm font-medium">
              Width (px)
              <input type="number" min="50" max="3000" value={width} onChange={(event) => { setWidth(Number(event.target.value)); clearResult(); }} className="mt-1" />
            </label>
            <label className="text-sm font-medium">
              Height (px)
              <input type="number" min="50" max="3000" value={height} onChange={(event) => { setHeight(Number(event.target.value)); clearResult(); }} className="mt-1" />
            </label>
          </div>

          <label className="mt-4 block text-sm font-medium">
            <span className="flex justify-between"><span>Photo share</span><span>{photoShare}%</span></span>
            <input type="range" min="50" max="85" value={photoShare} onChange={(event) => { setPhotoShare(Number(event.target.value)); clearResult(); }} className="mt-2 w-full accent-blue-700" />
          </label>

          <label className="mt-4 block text-sm font-medium">
            Maximum file size (KB)
            <input type="number" min="5" max="5000" value={maxKB} onChange={(event) => { setMaxKB(Number(event.target.value)); clearResult(); }} className="mt-1" />
          </label>

          <div className="mt-4 space-y-3 text-sm font-medium">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={cleanup} onChange={(event) => { setCleanup(event.target.checked); clearResult(); }} />
              Clean signature paper background
            </label>
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={border} onChange={(event) => { setBorder(event.target.checked); clearResult(); }} />
              Add a thin black border
            </label>
          </div>

          {!settingsValid && (
            <p className="mt-3 text-xs text-red-700">Use 50–3000px for width and height and 5–5000KB for the size.</p>
          )}

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={handleJoin}
              disabled={!photo.file || !signature.file || !settingsValid || isProcessing}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isProcessing ? 'Joining...' : 'Join photo & signature'}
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
            Processing stays in this browser. Your photo and signature are not uploaded.
          </p>
        </aside>
      </div>
    </div>
  );
}
