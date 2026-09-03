import React from "react";

export default function FeaturesPage() {
  const features = [
    {
      icon: "🎬",
      title: "Smart Crop Tool",
      description:
        "Drag, pinch-zoom, and pan to frame your photo perfectly. Mobile touch gestures work flawlessly.",
    },
    {
      icon: "🎨",
      title: "Brightness & Contrast",
      description:
        "Fine-tune lighting to ensure your scan quality passes automated checks without manual editing.",
    },
    {
      icon: "✍️",
      title: "Signature Cleanup",
      description:
        "Automatically convert signature ink to dark and background to white with adjustable threshold.",
    },
    {
      icon: "⚖️",
      title: "Automatic Compression",
      description:
        "Binary-search JPEG compression targets your exact KB range without losing face clarity.",
    },
    {
      icon: "👀",
      title: "Before/After Comparison",
      description:
        "Draggable divider lets you verify changes side-by-side before download.",
    },
    {
      icon: "🎯",
      title: "85+ Exam Presets",
      description:
        "Pre-configured specifications for SSC, UPSC, Banking, Police, NEET, JEE, and 30+ more exams.",
    },
    {
      icon: "🔒",
      title: "100% Private",
      description:
        "No server uploads. All processing happens in your browser. Your photo never leaves your device.",
    },
    {
      icon: "📱",
      title: "Fully Responsive",
      description:
        "Works perfectly on mobile, tablet, and desktop. Optimize your exam docs on the go.",
    },
    {
      icon: "⚡",
      title: "Lightning Fast",
      description:
        "Web Worker processing means no browser freezing. Instant crop, adjust, and compress.",
    },
    {
      icon: "🖼️",
      title: "Multiple Formats",
      description:
        "Supports JPG, PNG, WebP, HEIC (iPhone photos). Always outputs JPG for exam compatibility.",
    },
    {
      icon: "🎫",
      title: "Stamp Overlay",
      description:
        "Add name, date, or both stamps for UPSC and other exams requiring them.",
    },
    {
      icon: "📊",
      title: "Custom Specs",
      description:
        "Not on our preset list? Define your own pixel dimensions and KB range in seconds.",
    },
  ];

  const comparison = [
    {
      feature: "Crop to exact dimensions",
      kbsnap: "✓",
      manual: "❌",
      apps: "Limited",
    },
    {
      feature: "Target exact KB range",
      kbsnap: "✓",
      manual: "❌",
      apps: "❌",
    },
    {
      feature: "85+ Exam presets",
      kbsnap: "✓",
      manual: "❌",
      apps: "❌",
    },
    {
      feature: "Signature cleanup",
      kbsnap: "✓",
      manual: "❌",
      apps: "Limited",
    },
    {
      feature: "Private (no uploads)",
      kbsnap: "✓",
      manual: "✓",
      apps: "❌",
    },
    {
      feature: "Brightness/Contrast",
      kbsnap: "✓",
      manual: "❌",
      apps: "✓",
    },
    {
      feature: "Before/After comparison",
      kbsnap: "✓",
      manual: "❌",
      apps: "Limited",
    },
    {
      feature: "Mobile optimized",
      kbsnap: "✓",
      manual: "N/A",
      apps: "✓",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-text">
      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-16 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary-900">
            Why Choose KbSnap.in?
          </h1>
          <p className="text-lg text-textSecondary max-w-2xl mx-auto">
            The most comprehensive exam photo resizer for Indian competitive exams.
            Built by exam takers, for exam takers.
          </p>
        </div>

        {/* Value Propositions */}
        <div className="mb-16 grid md:grid-cols-3 gap-6">
          <div className="bg-primary-50 p-8 rounded-lg border-2 border-primary-200">
            <p className="text-4xl mb-4">🎯</p>
            <h3 className="text-xl font-bold text-primary-900 mb-2">Built for Exams</h3>
            <p className="text-textSecondary">
              Created specifically for Indian government exam specifications. 85+ presets verified
              by exam candidates.
            </p>
          </div>
          <div className="bg-secondary-50 p-8 rounded-lg border-2 border-secondary-200">
            <p className="text-4xl mb-4">🔒</p>
            <h3 className="text-xl font-bold text-secondary-900 mb-2">100% Private</h3>
            <p className="text-textSecondary">
              All processing happens in your browser. No uploads, no servers, no tracking. Your
              photo stays yours.
            </p>
          </div>
          <div className="bg-accent-50 p-8 rounded-lg border-2 border-accent-200">
            <p className="text-4xl mb-4">⚡</p>
            <h3 className="text-xl font-bold text-accent-900 mb-2">Absolutely Free</h3>
            <p className="text-textSecondary">
              No hidden fees, no subscriptions, no upgrades. Completely free, forever. Help
              thousands prep.
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-primary-900 mb-8 text-center">
            Complete Feature Set
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-backgroundSecondary p-6 rounded-lg hover:shadow-lg transition-shadow"
              >
                <p className="text-4xl mb-3">{feature.icon}</p>
                <h3 className="text-lg font-bold text-primary-900 mb-2">{feature.title}</h3>
                <p className="text-textSecondary text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Comparison Table */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-primary-900 mb-8 text-center">
            How We Compare
          </h2>
          <div className="overflow-x-auto border border-border rounded-lg">
            <table className="w-full">
              <thead>
                <tr className="bg-primary-50 border-b border-border">
                  <th className="px-6 py-4 text-left font-bold text-primary-900">Feature</th>
                  <th className="px-6 py-4 text-center font-bold text-primary-900 bg-success-50">
                    KbSnap.in
                  </th>
                  <th className="px-6 py-4 text-center font-bold text-textSecondary">
                    Manual Editing
                  </th>
                  <th className="px-6 py-4 text-center font-bold text-textSecondary">
                    Photo Apps
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row, index) => (
                  <tr key={index} className={index % 2 === 0 ? "bg-backgroundSecondary" : ""}>
                    <td className="px-6 py-4 font-medium text-text">{row.feature}</td>
                    <td className="px-6 py-4 text-center text-success-600 font-semibold bg-success-50">
                      {row.kbsnap}
                    </td>
                    <td className="px-6 py-4 text-center text-textSecondary">{row.manual}</td>
                    <td className="px-6 py-4 text-center text-textSecondary">{row.apps}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Workflow Section */}
        <div className="mb-16 bg-primary-50 p-8 rounded-lg">
          <h2 className="text-2xl font-bold text-primary-900 mb-8 text-center">
            Workflow in 4 Steps
          </h2>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              {
                num: "1",
                title: "Upload",
                desc: "Select or drag your photo",
              },
              {
                num: "2",
                title: "Crop & Adjust",
                desc: "Frame and fine-tune",
              },
              {
                num: "3",
                title: "Compress",
                desc: "Target exact KB",
              },
              {
                num: "4",
                title: "Download",
                desc: "Save to device",
              },
            ].map((step, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-500 text-white rounded-full font-bold mb-3">
                  {step.num}
                </div>
                <h3 className="font-bold text-primary-900 mb-1">{step.title}</h3>
                <p className="text-sm text-textSecondary">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-primary-900 mb-8 text-center">
            Common Questions
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                q: "Is it really free?",
                a: "Yes! KbSnap.in is 100% free with no hidden costs or premium versions.",
              },
              {
                q: "Do you track my data?",
                a: "No. All processing happens locally. We don't store, upload, or track anything.",
              },
              {
                q: "How many exams are covered?",
                a: "85+ presets for 36+ exams including SSC, UPSC, Banking, Police, and more.",
              },
              {
                q: "Works on mobile?",
                a: "Absolutely! Fully responsive with touch gestures optimized for phones.",
              },
            ].map((item, index) => (
              <div key={index} className="bg-backgroundSecondary p-6 rounded-lg">
                <h4 className="font-bold text-primary-900 mb-2">{item.q}</h4>
                <p className="text-textSecondary text-sm">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center bg-gradient-to-r from-primary-50 to-secondary-50 p-12 rounded-lg border-2 border-primary-200">
          <h3 className="text-3xl font-bold text-primary-900 mb-4">
            Ready to ace your exam application?
          </h3>
          <p className="text-lg text-textSecondary mb-8">
            Join thousands of candidates using KbSnap.in to prepare perfect exam photos.
          </p>
          <a
            href="/"
            className="inline-block px-8 py-4 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-bold text-lg"
          >
            Start Resizing Now
          </a>
        </div>
      </main>
    </div>
  );
}
