'use client';

import React from 'react';
import { Check, X } from 'lucide-react';

interface PassFailSealProps {
  status: 'pass' | 'fail' | 'pending';
  message?: string;
  details?: string;
}

export default function PassFailSeal({ status, message, details }: PassFailSealProps) {
  const isPass = status === 'pass';
  const baseClasses = 'inline-flex items-center gap-2 px-4 py-2 rounded font-bold text-sm transform -rotate-3 border-2';

  const statusClasses = isPass
    ? 'bg-green-50 text-green-700 border-green-700'
    : status === 'fail'
      ? 'bg-red-50 text-red-700 border-red-700'
      : 'bg-gray-50 text-gray-700 border-gray-400';

  return (
    <div className="flex flex-col gap-2">
      <div className={baseClasses + ' ' + statusClasses}>
        {isPass ? (
          <>
            <Check size={20} />
            <span>{message || '✓ PASS'}</span>
          </>
        ) : status === 'fail' ? (
          <>
            <X size={20} />
            <span>{message || '✗ FAIL'}</span>
          </>
        ) : (
          <>
            <div className="h-4 w-4 rounded-full border-2 border-gray-400 border-t-gray-600 animate-spin" />
            <span>{message || 'Processing...'}</span>
          </>
        )}
      </div>
      {details && (
        <p className="text-sm text-gray-600">{details}</p>
      )}
    </div>
  );
}
