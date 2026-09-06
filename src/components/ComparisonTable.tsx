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
    onlineUpload: '❓',
    desktopSoftware: 'Hard to control exact KB',
  },
  {
    feature: 'Add Name & Date',
    kbsnap: true,
    onlineUpload: 'Rarely',
    desktopSoftware: '❓ Time consuming',
  },
  {
    feature: 'iPhone HEIC/HEIF Support',
    kbsnap: 'Native support',
    onlineUpload: 'Requires converter',
    desktopSoftware: '❓ Depends on OS',
  },
  {
    feature: 'Processing Engine',
    kbsnap: 'WebAssembly',
    onlineUpload: 'Standard JavaScript',
    desktopSoftware: 'Native Application',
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
  return <div className="text-center text-sm text-gray-600">{value}</div>;
}

export default function ComparisonTable() {
  return (
    <section className="bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold mb-2 text-center">Why Choose KbSnap?</h2>
        <p className="text-center text-gray-600 mb-8">See how we stack up against other resizing methods. We prioritize your privacy and ease of use.</p>

        <div className="overflow-x-auto border border-gray-200 rounded-lg bg-white">
          <table className="w-full text-sm">
            <thead className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-bold">Feature</th>
                <th className="text-center px-4 py-3 font-bold text-blue-900">KbSnap</th>
                <th className="text-center px-4 py-3 font-bold">Online Upload</th>
                <th className="text-center px-4 py-3 font-bold">Desktop Software</th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((row, index) => (
                <tr
                  key={row.feature}
                  className={`border-b border-gray-200 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                >
                  <td className="px-4 py-3 font-semibold text-gray-900">{row.feature}</td>
                  <td className="px-4 py-3">
                    <Cell value={row.kbsnap} />
                  </td>
                  <td className="px-4 py-3">
                    <Cell value={row.onlineUpload} />
                  </td>
                  <td className="px-4 py-3">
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
