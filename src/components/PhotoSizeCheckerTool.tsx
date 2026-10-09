'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, RotateCcw, Upload, XCircle } from 'lucide-react';
import { readImageKind } from '@/lib/fileValidation';
import { buildUploadChecks, overallLevel, type CheckLevel, type UploadFacts, type UploadRules } from '@/lib/uploadCheck';
import { measureInkFillFromBlob } from '@/processing/signatureFill';
import type { CheckPreset } from '@/data/uploadCheckPresets';
import { fileTypeOf, sizeBucket, trackEvent } from '@/lib/analytics';

const CUSTOM = 'custom';
const MAX_FILE_BYTES = 20 * 1024 * 1024;

const VERDICT: Record<CheckLevel, { heading: string; className: string }> = {
  pass: { heading: 'Looks ready to upload', className: 'border-green-300 bg-green-50 text-green-900' },
  warn: { heading: 'Probably fine, but read the notes', className: 'border-amber-300 bg-amber-50 text-amber-900' },
  fail: { heading: 'Likely to be rejected', className: 'border-red-300 bg-red-50 text-red-900' },
};

function LevelIcon({ level }: { level: CheckLevel }) {
  if (level === 'pass') return <CheckCircle2 size={18} className="mt-0.5 flex-shrink-0 text-green-700" aria-label="Pass" />;
  if (level === 'warn') return <AlertTriangle size={18} className="mt-0.5 flex-shrink-0 text-amber-700" aria-label="Warning" />;
  return <XCircle size={18} className="mt-0.5 flex-shrink-0 text-red-700" aria-label="Fail" />;
}

async function readFacts(file: File): Promise<UploadFacts> {
  const kind = await readImageKind(file);
  const facts: UploadFacts = { fileName: file.name, sizeBytes: file.size, kind };
  if (kind !== 'jpeg' && kind !== 'png' && kind !== 'webp') return facts;
  try {
    const stored = await createImageBitmap(file, { imageOrientation: 'none' });
    const shown = await createImageBitmap(file, { imageOrientation: 'from-image' });
    facts.width = stored.width;
    facts.height = stored.height;
    facts.storedSideways = stored.width !== stored.height && stored.width === shown.height && stored.height === shown.width;
    stored.close();
    shown.close();
    facts.inkFill = await measureInkFillFromBlob(file);
  } catch {
    // Pixel size and ink can't be read on this browser; those rows are then left out.
  }
  return facts;
}

function parseNumber(value: string): number | undefined {
  const number = Number(value);
  return value.trim() !== '' && Number.isFinite(number) && number > 0 ? number : undefined;
}

export default function PhotoSizeCheckerTool({ presets }: { presets: CheckPreset[] }) {
  const [presetId, setPresetId] = useState(CUSTOM);
  const [customDocument, setCustomDocument] = useState<'photo' | 'signature'>('photo');
  const [minKB, setMinKB] = useState('');
  const [maxKB, setMaxKB] = useState('50');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [facts, setFacts] = useState<UploadFacts | null>(null);
  const [error, setError] = useState('');
  const [isReading, setIsReading] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => setIsHydrated(true), []);

  const preset = presets.find((item) => item.id === presetId);
  const rules: UploadRules = preset
    ? preset.rules
    : { minKB: parseNumber(minKB), maxKB: parseNumber(maxKB), width: parseNumber(width), height: parseNumber(height) };
  const documentType = preset ? preset.document : customDocument;

  const checks = useMemo(
    () => (facts ? buildUploadChecks(facts, rules, { document: documentType, pixelsPreferred: preset?.pixelsPreferred }) : []),
    // Rules are plain numbers; compare them by value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [facts, rules.minKB, rules.maxKB, rules.width, rules.height, documentType, preset?.pixelsPreferred]
  );
  const verdict = checks.length > 0 ? overallLevel(checks) : null;

  useEffect(() => {
    if (!verdict || !file) return;
    trackEvent('upload_check_completed', {
      tool: 'photo-size-checker',
      preset: preset?.id ?? CUSTOM,
      verdict,
      file_type: fileTypeOf(file),
      input_size_bucket: sizeBucket(file.size),
    });
    // Once per checked file and rule set.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verdict, file, presetId]);

  async function handleFile(selected: File | null) {
    if (!selected) return;
    if (selected.size > MAX_FILE_BYTES) {
      setError('This file is over 20MB. Upload portals never accept files this large; resize it first.');
      return;
    }
    setError('');
    setIsReading(true);
    setFile(selected);
    setFacts(null);
    try {
      setFacts(await readFacts(selected));
    } catch {
      setError('This file could not be read. Try another copy of the image.');
      setFile(null);
    } finally {
      setIsReading(false);
    }
  }

  function reset() {
    setFile(null);
    setFacts(null);
    setError('');
  }

  return (
    <div className="border border-gray-200 bg-white" data-tool-hydrated={isHydrated}>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="p-4 sm:p-6 lg:p-8">
          {!file ? (
            <label
              className="flex min-h-48 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-8 text-center hover:border-blue-500 hover:bg-blue-50 sm:min-h-64"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                void handleFile(event.dataTransfer.files?.[0] ?? null);
              }}
            >
              <Upload className="mb-4 text-blue-600" size={38} aria-hidden="true" />
              <span className="text-lg font-semibold text-gray-900">Choose the file you plan to upload</span>
              <span className="mt-2 text-sm text-gray-600">Checked on your device. Nothing is uploaded.</span>
              <input
                data-testid="checker-file-input"
                type="file"
                accept="image/*,.jpg,.jpeg,.png,.webp,.heic,.heif"
                onChange={(event) => {
                  const selected = event.target.files?.[0] ?? null;
                  event.target.value = '';
                  void handleFile(selected);
                }}
                className="sr-only"
              />
            </label>
          ) : (
            <div data-testid="checker-result" data-level={verdict ?? ''}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="break-all text-sm text-gray-700">
                  <span className="font-semibold text-gray-900">{file.name}</span>
                </p>
                <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-2 border border-gray-300 px-4 text-sm font-semibold hover:border-blue-500">
                  <RotateCcw size={16} aria-hidden="true" /> Check another file
                </button>
              </div>

              {isReading && <p className="mt-6 text-gray-700">Reading the file...</p>}

              {verdict && (
                <>
                  <div className={`mt-5 border p-4 ${VERDICT[verdict].className}`} role="status">
                    <p className="text-lg font-bold">{VERDICT[verdict].heading}</p>
                    {preset && <p className="mt-1 text-sm">Checked against the {preset.examName} {preset.document} limits.</p>}
                  </div>
                  <ul className="mt-5 space-y-3">
                    {checks.map((check) => (
                      <li key={check.id} data-testid={`upload-check-${check.id}`} data-level={check.level} className="flex items-start gap-3 border-b border-gray-100 pb-3">
                        <LevelIcon level={check.level} />
                        <div>
                          <p className="text-gray-900">{check.label}</p>
                          {check.fix && check.level !== 'pass' && (
                            <Link href={check.fix.href} className="mt-1 inline-block text-sm font-semibold text-blue-700 underline">
                              {check.fix.label} →
                            </Link>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                  {!rules.minKB && !rules.maxKB && (
                    <p className="mt-4 text-sm text-gray-600">Enter the KB limit from your form to check the file size too.</p>
                  )}
                </>
              )}
            </div>
          )}
          {error && <p role="alert" className="mt-4 text-sm font-medium text-red-700">{error}</p>}
        </div>

        <aside className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6 lg:border-l lg:border-t-0">
          <h2 className="text-lg font-bold">What to check against</h2>
          <label className="mt-4 block text-sm font-medium" htmlFor="checker-preset">Requirement</label>
          <select
            id="checker-preset"
            data-testid="checker-preset"
            value={presetId}
            onChange={(event) => setPresetId(event.target.value)}
            className="mt-1 w-full"
          >
            <option value={CUSTOM}>The numbers on my form</option>
            {presets.map((item) => (
              <option key={item.id} value={item.id}>
                {item.examName} — {item.document}
              </option>
            ))}
          </select>

          {preset ? (
            <div className="mt-4 text-sm leading-6 text-gray-700" data-testid="checker-official-rule">
              <p className="font-semibold text-gray-900">Official rule</p>
              <p className="mt-1">{preset.officialSummary}</p>
              <p className="mt-2">
                Checked by KbSnap on {preset.checkedOn} against{' '}
                <a href={preset.sourceUrl} className="font-semibold text-blue-700 underline" rel="noopener noreferrer" target="_blank">
                  the official notice
                </a>
                .
              </p>
            </div>
          ) : (
            <fieldset className="mt-4 space-y-4">
              <div>
                <span className="block text-sm font-medium">This file is a</span>
                <div className="mt-1 flex gap-4 text-sm">
                  {(['photo', 'signature'] as const).map((value) => (
                    <label key={value} className="flex min-h-11 items-center gap-2">
                      <input type="radio" name="checker-document" checked={customDocument === value} onChange={() => setCustomDocument(value)} />
                      {value === 'photo' ? 'Photo' : 'Signature'}
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-medium">
                  Min KB
                  <input data-testid="checker-min-kb" type="number" inputMode="decimal" min="0" value={minKB} onChange={(event) => setMinKB(event.target.value)} placeholder="e.g. 20" className="mt-1" />
                </label>
                <label className="text-sm font-medium">
                  Max KB
                  <input data-testid="checker-max-kb" type="number" inputMode="decimal" min="0" value={maxKB} onChange={(event) => setMaxKB(event.target.value)} placeholder="e.g. 50" className="mt-1" />
                </label>
                <label className="text-sm font-medium">
                  Width px
                  <input data-testid="checker-width" type="number" inputMode="numeric" min="0" value={width} onChange={(event) => setWidth(event.target.value)} placeholder="optional" className="mt-1" />
                </label>
                <label className="text-sm font-medium">
                  Height px
                  <input data-testid="checker-height" type="number" inputMode="numeric" min="0" value={height} onChange={(event) => setHeight(event.target.value)} placeholder="optional" className="mt-1" />
                </label>
              </div>
              <p className="text-xs text-gray-600">Leave pixels empty if your form gives only a KB limit.</p>
            </fieldset>
          )}
        </aside>
      </div>
    </div>
  );
}
