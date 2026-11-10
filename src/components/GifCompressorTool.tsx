'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Download, Film, RotateCcw, Upload } from 'lucide-react';
import { useRevealDownload } from './tool-ui/useRevealDownload';
import ProcessingErrorNotice from './tool-ui/ProcessingErrorNotice';
import DownloadFeedback from './tool-ui/DownloadFeedback';
import ToolProgress from './tool-ui/ToolProgress';
import MobileActionBar from './tool-ui/MobileActionBar';
import ShareFileButton from './tool-ui/ShareFileButton';
import {
  MAX_GIF_FRAMES,
  MAX_GIF_SIZE_MB,
  effectiveFrameStep,
  formatDuration,
  gifOutputName,
  gifOutputSize,
  gifSignatureError,
  type GifCompressResult,
  type GifInfo,
} from '@/processing/gif';
import { compressGifFile, inspectGif } from '@/processing/gifRunner';
import { smartNameFromFile } from '@/lib/fileNames';
import { downloadBlob, formatBytes } from '@/lib/download';
import { errorTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';

const TOOL = 'gif-compressor';
const INPUT_ID = 'gif-compressor-input';

const LEVELS = [
  { id: 'light', label: 'Light', colors: 256, tolerance: 8, hint: 'Closest to the original. Smaller savings.' },
  { id: 'balanced', label: 'Balanced', colors: 128, tolerance: 16, hint: 'Good savings with little visible change.' },
  { id: 'strong', label: 'Strong', colors: 64, tolerance: 32, hint: 'Smallest file. Gradients may band and motion may smear slightly.' },
] as const;
type LevelId = (typeof LEVELS)[number]['id'];

const SCALES = [
  { label: 'Original size', value: 1 },
  { label: '75%', value: 0.75 },
  { label: '50%', value: 0.5 },
  { label: '33%', value: 1 / 3 },
];

const FRAME_STEPS = [
  { label: 'Keep every frame', value: 1 },
  { label: 'Keep every 2nd frame', value: 2 },
  { label: 'Keep every 3rd frame', value: 3 },
];

interface Output extends GifCompressResult {
  blob: Blob;
  url: string;
}

function loopLabel(loopCount: number) {
  if (loopCount === 0) return 'loops forever';
  if (loopCount < 0) return 'plays once';
  return `plays ${loopCount + 1} times`;
}

export default function GifCompressorTool() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState('');
  const [info, setInfo] = useState<GifInfo | null>(null);
  const [level, setLevel] = useState<LevelId>('balanced');
  const [scale, setScale] = useState(1);
  const [frameStep, setFrameStep] = useState(1);
  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const [failure, setFailure] = useState<string | null>(null);
  const [stopped, setStopped] = useState(false);
  const [output, setOutput] = useState<Output | null>(null);
  const [downloadedFor, setDownloadedFor] = useState<Output | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const actionRef = useRef<HTMLButtonElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const urlsRef = useRef<Set<string>>(new Set());
  const sessionRef = useRef(0);

  useEffect(() => {
    setIsHydrated(true);
    trackEvent('tool_view', { tool: TOOL });
    const urls = urlsRef.current;
    return () => {
      abortRef.current?.abort();
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function makeUrl(blob: Blob) {
    const url = URL.createObjectURL(blob);
    urlsRef.current.add(url);
    return url;
  }

  function revoke(url: string) {
    if (!url) return;
    URL.revokeObjectURL(url);
    urlsRef.current.delete(url);
  }

  function clearOutput() {
    setOutput((current) => {
      if (current) revoke(current.url);
      return null;
    });
    setFailure(null);
    setStopped(false);
  }

  const busy = isReading || progress !== null;

  async function handleFile(chosen: File | null) {
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!chosen || busy) return;
    sessionRef.current += 1;
    const session = sessionRef.current;
    clearOutput();
    setError('');
    setInfo(null);
    setFile(null);
    setFileUrl((current) => {
      revoke(current);
      return '';
    });

    if (chosen.size === 0) {
      setError('This file is empty. Choose the GIF again.');
      return;
    }
    if (chosen.size > MAX_GIF_SIZE_MB * 1024 * 1024) {
      setError(`This GIF is ${formatBytes(chosen.size)}. Choose a GIF up to ${MAX_GIF_SIZE_MB}MB.`);
      return;
    }
    const signatureError = gifSignatureError(new Uint8Array(await chosen.slice(0, 12).arrayBuffer()));
    if (signatureError) {
      setError(signatureError);
      return;
    }

    setIsReading(true);
    try {
      const details = await inspectGif(chosen);
      if (sessionRef.current !== session) return;
      setFile(chosen);
      setInfo(details);
      setFileUrl(makeUrl(chosen));
      trackEvent('upload_started', { tool: TOOL, file_type: 'image/gif', frame_count: details.frameCount, size_bucket: sizeBucket(chosen.size) });
    } catch (caught) {
      if (sessionRef.current !== session) return;
      setError(caught instanceof Error && caught.message ? caught.message : 'This GIF couldn’t be read. It may be damaged.');
      trackEvent('processing_failed', { tool: TOOL, error_type: errorTypeOf(caught), file_type: 'image/gif', stage: 'open' });
    } finally {
      if (sessionRef.current === session) setIsReading(false);
    }
  }

  function settingChange<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      clearOutput();
    };
  }

  const levelConfig = LEVELS.find((item) => item.id === level) ?? LEVELS[1];
  const step = info ? effectiveFrameStep(info.frameCount, frameStep) : frameStep;
  const outSize = info ? gifOutputSize(info, scale) : null;

  async function handleCompress() {
    if (!file || !info || busy) return;
    clearOutput();
    setError('');
    const controller = new AbortController();
    abortRef.current = controller;
    const session = sessionRef.current;
    const options = { scale, colors: levelConfig.colors, tolerance: levelConfig.tolerance, frameStep };
    trackEvent('processing_started', { tool: TOOL, level, scale, frame_step: step, frame_count: info.frameCount });
    setProgress({ done: 0, total: info.frameCount * 2 });
    try {
      const result = await compressGifFile(file, options, {
        signal: controller.signal,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      if (sessionRef.current !== session) return;
      const blob = new Blob([result.bytes as BlobPart], { type: 'image/gif' });
      setOutput({ ...result, blob, url: makeUrl(blob) });
      trackEvent('processing_completed', {
        tool: TOOL,
        level,
        output_size_bucket: sizeBucket(blob.size),
        saved_percent: Math.round((1 - blob.size / file.size) * 100),
      });
    } catch (caught) {
      if (sessionRef.current !== session) return;
      if (caught instanceof Error && caught.name === 'AbortError') {
        setStopped(true);
        trackEvent('processing_cancelled', { tool: TOOL, frame_count: info.frameCount });
      } else {
        setFailure(errorTypeOf(caught));
        if (caught instanceof Error && caught.message) setError(caught.message);
        trackEvent('processing_failed', { tool: TOOL, error_type: errorTypeOf(caught), file_type: 'image/gif' });
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setProgress(null);
    }
  }

  function download() {
    if (!output || !file) return;
    downloadBlob(output.blob, smartNameFromFile(gifOutputName(file.name), output.blob.size, 'animation'));
    setDownloadedFor(output);
    trackEvent('download_completed', { tool: TOOL, file_count: 1, output_format: 'gif' });
  }

  function resetAll() {
    trackEvent('workflow_reset', { tool: TOOL });
    abortRef.current?.abort();
    sessionRef.current += 1;
    clearOutput();
    setFile(null);
    setInfo(null);
    setError('');
    setIsReading(false);
    setFileUrl((current) => {
      revoke(current);
      return '';
    });
  }

  const downloadRef = useRevealDownload(Boolean(output) && !progress);
  const shareFiles = useMemo(
    () => (output && file ? [{ blob: output.blob, fileName: smartNameFromFile(gifOutputName(file.name), output.blob.size, 'animation') }] : []),
    [output, file]
  );
  const saved = output && file ? 1 - output.blob.size / file.size : 0;
  const notSmaller = Boolean(output && file && output.blob.size >= file.size);

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      <input
        ref={fileInputRef}
        data-testid="tool-file-input"
        type="file"
        accept=".gif,image/gif"
        onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
        className="sr-only"
        id={INPUT_ID}
        aria-label="Choose a GIF to compress"
        aria-describedby="gif-limits"
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 p-4 sm:p-6 lg:p-8">
          {!file ? (
            <label
              htmlFor={INPUT_ID}
              className="flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-72"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                handleFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">{isReading ? 'Reading GIF…' : 'Choose a GIF'}</span>
              <span id="gif-limits" className="mt-2 text-sm text-gray-600">
                Animated or still .gif · up to {MAX_GIF_SIZE_MB}MB and {MAX_GIF_FRAMES} frames
              </span>
              <span className="mt-1 text-xs text-gray-500">Compressed on your device — the GIF is not uploaded.</span>
            </label>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 border border-gray-200 bg-gray-50 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">{file.name}</p>
                {info && (
                  <p className="text-xs text-gray-600" data-testid="gif-info">
                    {formatBytes(file.size)} · {info.width}×{info.height}px · {info.frameCount} frame{info.frameCount === 1 ? '' : 's'}
                    {info.frameCount > 1 ? ` · ${formatDuration(info.durationMs)} · ${loopLabel(info.loopCount)}` : ''}
                  </p>
                )}
              </div>
              <label
                htmlFor={INPUT_ID}
                className={`inline-flex min-h-11 cursor-pointer items-center border border-gray-300 bg-white px-3 text-sm font-semibold hover:border-blue-500 ${busy ? 'pointer-events-none opacity-50' : ''}`}
              >
                Change file
              </label>
            </div>
          )}

          {error && !failure && (
            <p role="alert" data-testid="tool-error" className="mt-4 text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          {file && fileUrl && (
            <div className={`mt-6 grid gap-4 ${output ? 'sm:grid-cols-2' : ''}`}>
              <figure className="border border-gray-200 bg-gray-50 p-2">
                <div className="flex aspect-video items-center justify-center bg-[length:16px_16px] bg-[linear-gradient(45deg,#eee_25%,transparent_25%),linear-gradient(-45deg,#eee_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#eee_75%),linear-gradient(-45deg,transparent_75%,#eee_75%)]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                  <img src={fileUrl} alt="Original GIF" className="max-h-full max-w-full object-contain" />
                </div>
                <figcaption className="mt-2 text-xs text-gray-700">
                  <span className="font-semibold">Original</span> · {formatBytes(file.size)}
                </figcaption>
              </figure>
              {output && (
                <figure className="border border-green-300 bg-green-50 p-2" data-testid="tool-result">
                  <div className="flex aspect-video items-center justify-center bg-[length:16px_16px] bg-[linear-gradient(45deg,#eee_25%,transparent_25%),linear-gradient(-45deg,#eee_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#eee_75%),linear-gradient(-45deg,transparent_75%,#eee_75%)]">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                    <img src={output.url} alt="Compressed GIF" className="max-h-full max-w-full object-contain" />
                  </div>
                  <figcaption className="mt-2 text-xs text-gray-700" data-testid="result-summary">
                    <span className="font-semibold">Compressed</span> · {formatBytes(output.blob.size)}
                    {!notSmaller && ` (${Math.round(saved * 100)}% smaller)`} · {output.width}×{output.height}px · {output.frameCount} frame
                    {output.frameCount === 1 ? '' : 's'}
                  </figcaption>
                </figure>
              )}
            </div>
          )}

          {failure && !progress && (
            <ProcessingErrorNotice reason={failure} context={{ kind: 'image' }} tool={TOOL} fileType="image/gif" onRetry={handleCompress} />
          )}

          {progress && (
            <ToolProgress
              className="mt-6"
              label={progress.done < progress.total / 2 ? 'Analysing colours…' : 'Compressing frames…'}
              done={progress.done}
              total={progress.total}
              onCancel={() => abortRef.current?.abort()}
              cancelLabel="Stop"
            />
          )}

          {stopped && !progress && (
            <p role="status" data-testid="job-stopped" className="mt-6 border-l-4 border-gray-400 bg-gray-50 p-3 text-sm text-gray-800">
              Stopped. Your original GIF is unchanged.
            </p>
          )}

          {output && !progress && (
            <div className="mt-6 border-t border-gray-200 pt-6">
              {notSmaller && (
                <p role="status" data-testid="not-smaller" className="mb-4 flex items-start gap-2 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                  <AlertTriangle size={18} className="mt-0.5 flex-none" aria-hidden="true" />
                  This GIF is already well optimised, so these settings didn’t make it smaller. Try the Strong level, a smaller size or
                  fewer frames — or keep your original.
                </p>
              )}
              {output.durationMs !== info?.durationMs && info && (
                <p className="mb-4 text-sm text-gray-700">
                  Total play time: {formatDuration(output.durationMs)} (original {formatDuration(info.durationMs)}).
                </p>
              )}
              <button
                ref={downloadRef}
                type="button"
                onClick={download}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
              >
                <Download size={18} aria-hidden="true" />
                Download GIF ({formatBytes(output.blob.size)})
              </button>
              <ShareFileButton files={shareFiles} tool={TOOL} onShared={() => setDownloadedFor(output)} />
              <DownloadFeedback visible={downloadedFor === output} tool={TOOL} />
            </div>
          )}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:border-l lg:border-t-0">
          <div className="mb-5 flex items-center gap-3">
            <Film className="text-blue-700" size={24} aria-hidden="true" />
            <h2 className="text-lg font-bold">Compression settings</h2>
          </div>

          <fieldset disabled={busy}>
            <legend className="mb-2 text-sm font-medium">Level</legend>
            <div className="grid grid-cols-3 gap-2">
              {LEVELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={level === item.id}
                  onClick={() => settingChange(setLevel)(item.id)}
                  className={`min-h-11 border px-2 text-sm font-semibold ${level === item.id ? 'border-blue-700 bg-blue-700 text-white' : 'border-gray-300 bg-white hover:border-blue-500'}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-600">
              {levelConfig.hint} Up to {levelConfig.colors} colours.
            </p>
          </fieldset>

          <label className="mt-5 block text-sm font-medium">
            Size
            <select value={scale} onChange={(event) => settingChange(setScale)(Number(event.target.value))} disabled={busy} className="mt-1 w-full">
              {SCALES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                  {info ? ` — ${gifOutputSize(info, option.value).width}×${gifOutputSize(info, option.value).height}px` : ''}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-5 block text-sm font-medium">
            Frames
            <select
              value={frameStep}
              onChange={(event) => settingChange(setFrameStep)(Number(event.target.value))}
              disabled={busy || (info !== null && info.frameCount < 3)}
              className="mt-1 w-full"
            >
              {FRAME_STEPS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-2 text-xs text-gray-600">
            {info && info.frameCount < 3
              ? 'This GIF has too few frames to drop any.'
              : 'Dropped frames’ time is added to the frames kept, so the animation plays at the same speed, just less smoothly.'}
            {info && step !== frameStep && info.frameCount >= 3 ? ' Some frames are kept so the GIF stays animated.' : ''}
          </p>

          {info && outSize && (
            <p className="mt-5 text-xs text-gray-700" data-testid="gif-plan">
              Output: {outSize.width}×{outSize.height}px, about {Math.ceil(info.frameCount / step)} frames, same timing and loop setting.
            </p>
          )}

          <div className="mt-6 space-y-3">
            <button
              ref={actionRef}
              type="button"
              onClick={handleCompress}
              disabled={!file || !info || busy}
              className="min-h-11 w-full bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {progress ? 'Compressing…' : 'Compress GIF'}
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
            Processing stays in this browser. Your GIF is not uploaded to KbSnap. Comments and other text stored inside the GIF are not kept.
          </p>
        </aside>
      </div>
      <MobileActionBar
        active={Boolean(file) && !output}
        targetRef={actionRef}
        label={progress ? 'Compressing…' : 'Compress GIF'}
        status={info ? `${info.frameCount} frames · ${formatBytes(file?.size ?? 0)}` : undefined}
        disabled={!file || !info || busy}
        onAction={handleCompress}
      />
    </div>
  );
}
