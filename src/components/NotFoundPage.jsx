import React from "react";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background text-text flex items-center justify-center px-4">
      <div className="text-center">
        {/* 404 Display */}
        <div className="mb-8">
          <h1 className="text-9xl font-black text-primary-500 mb-2">404</h1>
          <div className="text-5xl mb-4">🔍</div>
        </div>

        {/* Error Message */}
        <h2 className="text-3xl md:text-4xl font-bold text-primary-900 mb-4">
          Page Not Found
        </h2>
        <p className="text-lg text-textSecondary mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist. It might have been moved or deleted.
          Let's get you back on track.
        </p>

        {/* Quick Links */}
        <div className="grid sm:grid-cols-2 gap-4 mb-12 max-w-md mx-auto">
          <a
            href="/"
            className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
          >
            📸 Resize Photo
          </a>
          <a
            href="/search/"
            className="px-6 py-3 bg-secondary-500 text-white rounded-lg hover:bg-secondary-600 transition-colors font-medium"
          >
            🔍 Find Exam
          </a>
          <a
            href="/guides/"
            className="px-6 py-3 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors font-medium"
          >
            📖 Read Guides
          </a>
          <a
            href="/faq/"
            className="px-6 py-3 bg-neutral-500 text-white rounded-lg hover:bg-neutral-600 transition-colors font-medium"
          >
            ❓ Help & FAQ
          </a>
        </div>

        {/* Suggestions */}
        <div className="bg-backgroundSecondary p-6 rounded-lg max-w-md mx-auto">
          <h3 className="font-bold text-primary-900 mb-3">What you might be looking for:</h3>
          <ul className="text-textSecondary text-sm space-y-2 text-left">
            <li>✓ Main resizer tool on homepage</li>
            <li>✓ Exam search and specifications</li>
            <li>✓ How-to guides and tutorials</li>
            <li>✓ Frequently asked questions</li>
            <li>✓ About, Privacy, Terms pages</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
