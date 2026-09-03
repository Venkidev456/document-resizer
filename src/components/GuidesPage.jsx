import React from "react";
import { getAllGuides } from "../data/guides.js";

export default function GuidesPage() {
  const guides = getAllGuides();

  return (
    <div className="min-h-screen bg-background text-text">
      <main className="max-w-5xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary-900">
            Guides & Resources
          </h1>
          <p className="text-lg text-textSecondary max-w-2xl mx-auto">
            Expert tips and tutorials to help you prepare perfect exam photos and signatures.
            Master the requirements for 85+ Indian government exams.
          </p>
        </div>

        {/* Guides Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {guides.map((guide) => (
            <a
              key={guide.id}
              href={`/guides/${guide.slug}/`}
              className="group bg-backgroundSecondary hover:bg-backgroundTertiary border border-border rounded-lg p-6 transition-all hover:shadow-lg cursor-pointer"
            >
              {/* Category Badge */}
              <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 text-sm font-semibold rounded-full mb-4">
                {guide.category}
              </span>

              {/* Title */}
              <h3 className="text-xl font-bold text-primary-900 group-hover:text-primary-600 mb-2 transition-colors">
                {guide.title}
              </h3>

              {/* Excerpt */}
              <p className="text-textSecondary mb-4 leading-relaxed">
                {guide.excerpt}
              </p>

              {/* Metadata */}
              <div className="flex items-center justify-between pt-4 border-t border-border text-sm text-textTertiary">
                <span>📖 {guide.readTime} min read</span>
                <span>📅 {new Date(guide.date).toLocaleDateString("en-IN")}</span>
              </div>

              {/* Arrow */}
              <div className="mt-4 flex items-center text-primary-500 group-hover:translate-x-2 transition-transform font-semibold">
                Read Guide →
              </div>
            </a>
          ))}
        </div>

        {/* Featured Guide Highlight */}
        {guides.length > 0 && (
          <div className="mt-16 bg-gradient-to-r from-primary-50 to-secondary-50 p-8 rounded-lg border border-primary-200">
            <h3 className="text-2xl font-bold text-primary-900 mb-2">
              🌟 Featured: {guides[0].title}
            </h3>
            <p className="text-textSecondary mb-4">{guides[0].description}</p>
            <a
              href={`/guides/${guides[0].slug}/`}
              className="inline-block px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
            >
              Start Reading
            </a>
          </div>
        )}

        {/* Help CTA */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-primary-900 mb-4">
            Ready to resize your exam photo?
          </h3>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/"
              className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
            >
              Go to Resizer
            </a>
            <a
              href="/search/"
              className="px-6 py-3 bg-border text-primary-900 rounded-lg hover:bg-backgroundTertiary transition-colors font-medium"
            >
              Find Your Exam
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
