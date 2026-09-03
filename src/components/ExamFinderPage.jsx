import React, { useState, useMemo } from "react";
import { PRESETS } from "../data/presets.js";

export default function ExamFinderPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDocType, setSelectedDocType] = useState("all");

  // Get unique categories and doc types
  const categories = ["all", ...new Set(PRESETS.map((p) => p.category))];
  const docTypes = ["all", ...new Set(PRESETS.map((p) => p.document))];

  // Filter presets based on search and filters
  const filteredPresets = useMemo(() => {
    return PRESETS.filter((preset) => {
      const matchesSearch =
        searchTerm === "" ||
        preset.exam.toLowerCase().includes(searchTerm.toLowerCase()) ||
        preset.document.toLowerCase().includes(searchTerm.toLowerCase()) ||
        preset.slug.includes(searchTerm.toLowerCase());

      const matchesCategory = selectedCategory === "all" || preset.category === selectedCategory;
      const matchesDocType = selectedDocType === "all" || preset.document === selectedDocType;

      return matchesSearch && matchesCategory && matchesDocType;
    });
  }, [searchTerm, selectedCategory, selectedDocType]);

  return (
    <div className="min-h-screen bg-background text-text">
      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary-900">
            Exam Finder
          </h1>
          <p className="text-lg text-textSecondary max-w-2xl mx-auto">
            Search 85+ Indian government exams and get exact photo/signature specifications
            for SSC, UPSC, Banking, Police, NEET, JEE, and more.
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="Search by exam name, category, or document type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-6 py-4 border-2 border-border rounded-lg text-lg focus:outline-none focus:border-primary-500 bg-background"
          />
        </div>

        {/* Filters */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Category Filter */}
          <div>
            <label className="block text-sm font-semibold text-primary-900 mb-2">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary-500 bg-background"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "All Categories" : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Document Type Filter */}
          <div>
            <label className="block text-sm font-semibold text-primary-900 mb-2">
              Document Type
            </label>
            <select
              value={selectedDocType}
              onChange={(e) => setSelectedDocType(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:border-primary-500 bg-background"
            >
              {docTypes.map((type) => (
                <option key={type} value={type}>
                  {type === "all" ? "All Types" : type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 text-textSecondary">
          Found <span className="font-bold text-primary-900">{filteredPresets.length}</span> exams
        </div>

        {/* Presets Grid */}
        {filteredPresets.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPresets.map((preset) => (
              <a
                key={preset.id}
                href={`/resizer/${preset.slug}/`}
                className="group bg-backgroundSecondary hover:bg-backgroundTertiary border border-border rounded-lg p-6 transition-all hover:shadow-lg hover:border-primary-300"
              >
                {/* Exam Name */}
                <h3 className="text-lg font-bold text-primary-900 group-hover:text-primary-600 mb-2 transition-colors">
                  {preset.exam}
                </h3>

                {/* Document Type Badge */}
                <span className="inline-block px-2 py-1 bg-secondary-100 text-secondary-700 text-xs font-semibold rounded mb-3">
                  {preset.document}
                </span>

                {/* Specifications */}
                <div className="space-y-2 text-sm text-textSecondary mb-4">
                  <div className="flex justify-between">
                    <span>📐 Pixels:</span>
                    <span className="font-mono font-semibold text-text">
                      {preset.wPx}×{preset.hPx}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>📦 File Size:</span>
                    <span className="font-mono font-semibold text-text">
                      {preset.minKB}–{preset.maxKB} KB
                    </span>
                  </div>
                  {preset.sourceLabel && (
                    <div className="flex justify-between">
                      <span>📚 Source:</span>
                      <span className="font-semibold text-text">{preset.sourceLabel}</span>
                    </div>
                  )}
                </div>

                {/* Status Badge */}
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded ${
                      preset.status === "verified"
                        ? "bg-success-100 text-success-700"
                        : "bg-warning-100 text-warning-700"
                    }`}
                  >
                    {preset.status === "verified" ? "✓ Verified" : "⚠ Pending"}
                  </span>
                  <span className="text-primary-500 group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-backgroundSecondary rounded-lg">
            <h3 className="text-xl font-bold text-primary-900 mb-2">
              No exams found
            </h3>
            <p className="text-textSecondary mb-6">
              Try adjusting your search filters to find what you're looking for.
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setSelectedDocType("all");
              }}
              className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Stats Section */}
        <div className="mt-16 grid md:grid-cols-3 gap-6">
          <div className="bg-primary-50 p-6 rounded-lg text-center">
            <p className="text-3xl font-bold text-primary-900 mb-2">85+</p>
            <p className="text-textSecondary">Exam Presets</p>
          </div>
          <div className="bg-secondary-50 p-6 rounded-lg text-center">
            <p className="text-3xl font-bold text-secondary-900 mb-2">36+</p>
            <p className="text-textSecondary">Government Exams</p>
          </div>
          <div className="bg-accent-50 p-6 rounded-lg text-center">
            <p className="text-3xl font-bold text-accent-900 mb-2">100%</p>
            <p className="text-textSecondary">Private Processing</p>
          </div>
        </div>

        {/* Help CTA */}
        <div className="mt-16 text-center bg-backgroundSecondary p-8 rounded-lg">
          <h3 className="text-2xl font-bold text-primary-900 mb-3">
            Can't find your exam?
          </h3>
          <p className="text-textSecondary mb-6">
            Use "Custom Specs" in the resizer to set your own pixel dimensions and KB range.
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
          >
            Go to Resizer with Custom Specs
          </a>
        </div>
      </main>
    </div>
  );
}
