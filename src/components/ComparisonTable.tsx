'use client';

import { Check, X } from 'lucide-react';

interface ComparisonRow {
  feature: string;
  kbsnap: boolean | string;
  onlineUpload: boolean | string;
  desktopSoftware: boolean | string;
}

const comparisons: ComparisonRow[] = [
  {
    feature: 'Privacy (Local Processing)',
    kbsnap: true,
    onlineUpload: false,
    desktopSoftware: true,
  },
  {
    feature: 'Pre-set Exam Dimensions',
    kbsnap: true,
    onlineUpload: 'Varies',
    desktopSoftware: 'Manual setup needed',
  },
  {
    feature: 'Automatic File Size Compression',
    kbsnap: true,
    onlineUpload: 'Varies',
    desktopSoftware: 'Hard to control exact KB',
  },
  {
    feature: 'Add Name & Date',
    kbsnap: true,
    onlineUpload: 'Rarely',
    desktopSoftware: 'Manual editing',
  },
  {
    feature: 'iPhone HEIC/HEIF Support',
    kbsnap: 'Built in',
    onlineUpload: 'Requires converter',
    desktopSoftware: 'Depends on OS',
  },
  {
    feature: 'Where Files Are Processed',
    kbsnap: 'Your browser',
    onlineUpload: 'Remote server',
    desktopSoftware: 'Your computer',
  },
  {
    feature: 'Ease of Use',
    kbsnap: 'Easiest',
    onlineUpload: 'Moderate',
    desktopSoftware: 'Difficult',
  },
  {
    feature: 'Cost',
    kbsnap: '100% Free',
    onlineUpload: 'Often Freemium/Ads',
    desktopSoftware: 'Expensive',
  },
];

function Cell({ value }: { value: boolean | string }) {
  if (value === true) {
    return (
      <div className="flex items-center justify-center">
        <Check className="w-5 h-5 text-green-600" />
      </div>
    );
  }
  if (value === false) {
    return (
      <div className="flex items-center justify-center">
        <X className="w-5 h-5 text-red-600" />
      </div>
    );
  }
  return <div className="text-center text-gray-600">{value}</div>;
}

export default function ComparisonTable() {
  return (
    <section className="bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold mb-2 text-center">Why Choose KbSnap?</h2>
        <p className="text-center text-gray-600 mb-8">See how we stack up against other resizing methods. We prioritize your privacy and ease of use.</p>

        <div className="overflow-x-auto border border-gray-200 rounded-lg bg-white" tabIndex={0} role="region" aria-label="KbSnap compared with other methods">
          <table className="w-full text-xs sm:text-sm">
            <thead className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-gray-200">
              <tr>
                <th className="text-left px-2 py-2 sm:px-4 sm:py-3 font-bold">Feature</th>
                <th className="text-center px-2 py-2 sm:px-4 sm:py-3 font-bold text-blue-900">KbSnap</th>
                <th className="text-center px-2 py-2 sm:px-4 sm:py-3 font-bold">Online Upload</th>
                <th className="text-center px-2 py-2 sm:px-4 sm:py-3 font-bold">Desktop Software</th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((row, index) => (
                <tr
                  key={row.feature}
                  className={`border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                >
                  <td className="px-2 py-2 sm:px-4 sm:py-3 font-semibold text-gray-900">{row.feature}</td>
                  <td className="px-2 py-2 sm:px-4 sm:py-3">
                    <Cell value={row.kbsnap} />
                  </td>
                  <td className="px-2 py-2 sm:px-4 sm:py-3">
                    <Cell value={row.onlineUpload} />
                  </td>
                  <td className="px-2 py-2 sm:px-4 sm:py-3">
                    <Cell value={row.desktopSoftware} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
