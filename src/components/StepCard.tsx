'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, RotateCcw } from 'lucide-react';
import PassFailSeal from './PassFailSeal';
import type { DocumentSpec } from '@/data/exams';

interface StepCardProps {
  stepNumber: number;
  title: string;
  spec: DocumentSpec;
  dopOverlay?: boolean;
  notes?: string;
  onProcess: (file: File, options: ProcessOptions) => Promise<ProcessResult>;
}

export interface ProcessOptions {
  brightness: number;
  contrast: number;
  cleanupEnabled?: boolean;
  cleanupThreshold?: number;
  dopDate?: string;
  dopName?: string;
}

export interface ProcessResult {
  blob: Blob;
  width: number;
  height: number;
  sizeKB: number;
  status: 'pass' | 'fail';
  message: string;
}

export default function StepCard({
  stepNumber,
  title,
  spec,
  dopOverlay,
  notes,
  onProcess,
}: StepCardProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [dopDate, setDopDate] = useState(new Date().toISOString().split('T')[0]);
  const [dopName, setDopName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setResult(null);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleProcess = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    try {
      const result = await onProcess(selectedFile, {
        brightness,
        contrast,
        dopDate,
        dopName,
      });
      setResult(result);
    } catch (error) {
      setResult({
        blob: new Blob(),
        width: 0,
        height: 0,
        sizeKB: 0,
        status: 'fail',
        message: error instanceof Error ? error.message : 'Processing failed',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!result?.blob) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview('');
    setResult(null);
    setBrightness(0);
    setContrast(0);
    setDopDate(new Date().toISOString().split('T')[0]);
    setDopName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const aspRatio = (spec.w / spec.h).toFixed(2);
  const specLabel = `${spec.w}×${spec.h}px · ${spec.minKB}–${spec.maxKB}KB · JPG`;

  return (
    <div className="border border-gray-300 rounded-lg p-6 mb-6 bg-white">
      {/* Step Header */}
      <div className="flex items-start gap-4 mb-4">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
            {stepNumber}
          </div>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="text-sm text-gray-600 mt-1">{specLabel}</p>
          {notes && <p className="text-xs text-gray-500 italic mt-2">Note: {notes}</p>}
        </div>
      </div>

      {/* File Upload */}
      <div className="mb-4">
        <label className="block border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-gray-400 transition">
          <div className="text-gray-600">
            <Upload className="mx-auto mb-2" size={32} />
            <strong>Click to upload</strong> or drag and drop
            <p className="text-xs text-gray-500 mt-1">PNG, JPG, HEIC (up to 50MB)</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>

      {/* Preview + Adjustments */}
      {preview && !result && (
        <>
          {/* Preview Image */}
          <div className="mb-4 border border-gray-300 rounded-lg overflow-hidden bg-gray-100">
            <img
              src={preview}
              alt="Preview"
              className="w-full max-h-64 object-contain"
              style={{
                filter: `brightness(${100 + brightness}%) contrast(${100 + contrast}%)`,
              }}
            />
          </div>

          {/* Adjustments */}
          <div className="space-y-4 mb-4">
            {/* Brightness */}
            <div>
              <label className="text-sm font-medium flex justify-between mb-2">
                <span>Brightness</span>
                <span className="text-gray-500">{brightness > 0 ? '+' : ''}{brightness}</span>
              </label>
              <input
                type="range"
                min="-100"
                max="100"
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* Contrast */}
            <div>
              <label className="text-sm font-medium flex justify-between mb-2">
                <span>Contrast</span>
                <span className="text-gray-500">{contrast > 0 ? '+' : ''}{contrast}</span>
              </label>
              <input
                type="range"
                min="-100"
                max="100"
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            {/* DOP Overlay */}
            {dopOverlay && (
              <>
                <div>
                  <label className="text-sm font-medium block mb-2">
                    Date (DD/MM/YYYY)
                  </label>
                  <input
                    type="date"
                    value={dopDate}
                    onChange={(e) => setDopDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-2">
                    Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={dopName}
                    onChange={(e) => setDopName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                  />
                </div>
              </>
            )}
          </div>

          {/* Process Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleProcess}
              disabled={isProcessing}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {isProcessing ? 'Processing...' : 'Process'}
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-4">
          <PassFailSeal
            status={result.status}
            message={result.status === 'pass' ? '✓ PASS' : '✗ FAIL'}
            details={result.message}
          />

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Output Size:</span>
                <span className="font-mono font-semibold text-gray-900 ml-2">
                  {result.width}×{result.height}px
                </span>
              </div>
              <div>
                <span className="text-gray-600">File Size:</span>
                <span className={`font-mono font-semibold ml-2 ${result.sizeKB <= spec.maxKB && result.sizeKB >= spec.minKB ? 'text-green-700' : 'text-red-700'}`}>
                  {result.sizeKB} KB
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
            >
              <Download size={18} />
              Download
            </button>
            <button
              onClick={handleReset}
              className="flex-1 border border-gray-300 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50 transition"
            >
              New Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
