'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon, Sparkles } from 'lucide-react';
import { compressToTarget } from '@/processing/processingEngine.js';

const PRESETS = [20, 50, 100] as const;

export default function ResizeToKBTool() {
  const [selectedKB, setSelectedKB] = useState<number>(20);
  const [customKB, setCustomKB] = useState<number>(20);
  const [fileName, setFileName] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultSizeKB, setResultSizeKB] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [previewUrl, resultUrl]);

  const effectiveKB = selectedKB || customKB;

  const handleFile = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, WebP, HEIC, etc.).');
      return;
    }

    setError('');
    setFileName(file.name);
    setResultUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return null;
    });
    setResultSizeKB(null);

    const nextPreviewUrl = URL.createObjectURL(file);
    setPreviewUrl((current) => {
      if (current) URL.revokeObjectURL(current);
      return nextPreviewUrl;
    });
  };

  const handleProcess = async () => {
    if (!previewUrl || !fileInputRef.current?.files?.[0]) return;

    const file = fileInputRef.current.files[0];
    const targetKB = Math.max(1, Math.min(500, effectiveKB));
    setError('');
    setIsProcessing(true);

    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Unable to read that image.'));
        image.src = previewUrl;
      });

      const canvas = document.createElement('canvas');
      const maxDimension = 1800;
      const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));

      const context = canvas.getContext('2d');
      if (!context) {
        throw new Error('Canvas is not supported in this browser.');
      }

      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(img, 0, 0, canvas.width, canvas.height);

      const minKB = Math.max(1, targetKB);
      const maxKB = Math.max(minKB, targetKB + 2);
      const compressed = await compressToTarget(canvas, minKB, maxKB);

      setResultUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return URL.createObjectURL(compressed.blob);
      });
      setResultSizeKB(Number((compressed.sizeKB || 0).toFixed(1)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Compression failed. Please try another image.');
    } finally {
      setIsProcessing(false);
    }
  };

  const faq = [
    {
      q: 'What does this tool do?',
      a: 'It compresses an uploaded image to a fixed target size: 20KB, 50KB, 100KB, or a custom value. This is useful for form submissions, photo uploads, and government application documents.',
    },
    {
      q: 'Does it leave my file on a server?',
      a: 'No. The process runs in your browser with the Canvas API. Your image stays on your device during compression and export.',
    },
    {
      q: 'Can I use custom KB targets?',
      a: 'Yes. Choose 20KB, 50KB, or 100KB, or enter a custom target value from 1KB to 500KB.',
    },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Resize Image to Exact KB Size',
          url: 'https://www.kbsnap.in/tools/resize-image-to-kb',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'INR',
          },
        }) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <main className="container-max py-12">
        <div className="max-w-6xl mx-auto px-4">
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">Image compression tool</p>
            <h1 className="mt-3 text-4xl md:text-5xl font-bold text-gray-900">
              Resize or Compress Image to Exact KB Size
            </h1>
            <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
              Convert your photo to an exact target size for exam forms, government applications, ID uploads, and other file-size limits.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
              <div className="flex flex-wrap gap-3 mb-6">
                {[20, 50, 100].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setSelectedKB(value);
                      setCustomKB(value);
                    }}
                    className={`px-4 py-2 rounded-full border font-semibold transition ${
                      selectedKB === value
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                    }`}
                  >
                    {value}KB
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => handleFile(event.target.files?.[0] ?? null)}
                />

                {previewUrl ? (
                  <div className="space-y-4">
                    <img
                      src={previewUrl}
                      alt="Uploaded preview"
                      className="mx-auto max-h-72 rounded-lg object-contain shadow-sm"
                    />
                    <div className="text-sm text-slate-600">{fileName}</div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                      <ImageIcon className="h-8 w-8" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900">Upload image</h2>
                      <p className="mt-2 text-slate-600">Pick a JPG, PNG, WebP, or HEIC image to compress it to the exact KB target.</p>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {previewUrl ? 'Change Image' : 'Choose File'}
                  </button>

                  {previewUrl && (
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600 transition disabled:cursor-not-allowed disabled:opacity-60"
                      onClick={handleProcess}
                      disabled={isProcessing}
                    >
                      {isProcessing ? 'Compressing…' : `Compress to ${effectiveKB}KB`}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <label className="text-sm font-medium text-slate-700">Custom KB</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  step={1}
                  value={customKB}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    setSelectedKB(0);
                    setCustomKB(Number.isFinite(value) ? value : 20);
                  }}
                  className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
                <span className="text-sm text-slate-500">Target size: {effectiveKB}KB</span>
              </div>

              {error && (
                <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
            </section>

            <aside className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex items-center gap-2 text-blue-600">
                  <Sparkles className="h-5 w-5" />
                  <span className="font-semibold">Compression target</span>
                </div>
                <div className="mt-4 text-3xl font-bold text-slate-900">{effectiveKB}KB</div>
                <p className="mt-2 text-sm text-slate-600">
                  Ideal for exam forms, document uploads, and standard government photo size limits.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-xl font-bold text-slate-900">Output</h2>

                {resultUrl ? (
                  <div className="mt-4 space-y-4">
                    <img
                      src={resultUrl}
                      alt="Compressed output"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
                    />
                    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                      <span>Final file size</span>
                      <strong>{resultSizeKB ?? '--'} KB</strong>
                    </div>
                    <a
                      href={resultUrl}
                      download={`compressed-${effectiveKB}kb.jpg`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700 transition"
                    >
                      <Download className="h-4 w-4" />
                      Download JPG
                    </a>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-600">
                    Upload an image and click compress to generate an exact-size output.
                  </p>
                )}
              </div>
            </aside>
          </div>

          <section className="mt-12 rounded-2xl bg-blue-50 border border-blue-100 p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900">Why this works</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              <div className="rounded-xl bg-white p-4 border border-blue-100">
                <h3 className="font-semibold text-slate-900">Exact targets</h3>
                <p className="mt-2 text-sm text-slate-600">Quickly compress to 20KB, 50KB, 100KB, or a custom value without leaving the browser.</p>
              </div>
              <div className="rounded-xl bg-white p-4 border border-blue-100">
                <h3 className="font-semibold text-slate-900">No signup</h3>
                <p className="mt-2 text-sm text-slate-600">Use the tool instantly. No account, payment, or external upload required.</p>
              </div>
              <div className="rounded-xl bg-white p-4 border border-blue-100">
                <h3 className="font-semibold text-slate-900">Works in-browser</h3>
                <p className="mt-2 text-sm text-slate-600">Compression happens with client-side canvas processing for privacy and speed.</p>
              </div>
            </div>
          </section>

          <section className="mt-12 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-slate-900 mb-6">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faq.map((item) => (
                <div key={item.q} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-900">{item.q}</h3>
                  <p className="mt-2 text-slate-700">{item.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
