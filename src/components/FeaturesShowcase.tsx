'use client';

import { FEATURES } from '@/data/features';

export default function FeaturesShowcase() {
  return (
    <section className="bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-bold mb-2 text-center">Everything you need for your application</h2>
        <p className="text-center text-gray-600 mb-8">Don't let a simple photo rejection ruin your year of preparation. See the exact pixel size and KB of every file before you upload it.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feature) => (
            <div key={feature.id} className="bg-white rounded-lg p-6 border border-gray-100 hover:shadow-lg transition">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-bold mb-2 text-gray-900">{feature.title}</h3>
              <p className="text-gray-600 text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
