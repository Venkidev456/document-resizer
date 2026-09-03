import React from "react";
import { getGuideBySlug, getAllGuides } from "../data/guides.js";

export default function GuideDetailPage({ route }) {
  const guide = getGuideBySlug(route?.path?.split("/")[2]);
  const allGuides = getAllGuides();
  const currentIndex = allGuides.findIndex((g) => g.slug === guide?.slug);
  const nextGuide = allGuides[currentIndex + 1];
  const prevGuide = currentIndex > 0 ? allGuides[currentIndex - 1] : null;

  if (!guide) {
    return (
      <div className="min-h-screen bg-background text-text flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary-900 mb-4">Guide Not Found</h1>
          <p className="text-textSecondary mb-6">
            The guide you're looking for doesn't exist.
          </p>
          <a
            href="/guides/"
            className="inline-block px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
          >
            Back to Guides
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <main className="max-w-3xl mx-auto px-4 py-12">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center text-sm text-textSecondary">
          <a href="/" className="hover:text-primary-500 transition-colors">
            Home
          </a>
          <span className="mx-2">/</span>
          <a href="/guides/" className="hover:text-primary-500 transition-colors">
            Guides
          </a>
          <span className="mx-2">/</span>
          <span className="text-text font-medium">{guide.title}</span>
        </nav>

        {/* Header */}
        <article>
          <header className="mb-8">
            <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 text-sm font-semibold rounded-full mb-4">
              {guide.category}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-primary-900 mb-4">
              {guide.title}
            </h1>
            <p className="text-lg text-textSecondary mb-4">{guide.description}</p>
            <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-border text-sm text-textSecondary">
              <span>📝 By {guide.author}</span>
              <span>📅 {new Date(guide.date).toLocaleDateString("en-IN")}</span>
              <span>📖 {guide.readTime} min read</span>
            </div>
          </header>

          {/* Content */}
          <div className="prose prose-sm md:prose md:prose-lg max-w-none mb-12">
            {guide.content
              .split("\n\n")
              .map((paragraph, index) => {
                if (paragraph.startsWith("#")) {
                  const level = paragraph.match(/^#+/)[0].length;
                  const text = paragraph.replace(/^#+\s/, "");
                  const HeadingTag = `h${level + 1}`;
                  return (
                    <HeadingTag
                      key={index}
                      className={`font-bold text-primary-900 mt-8 mb-4 ${
                        level === 1 ? "text-3xl" : level === 2 ? "text-2xl" : "text-xl"
                      }`}
                    >
                      {text}
                    </HeadingTag>
                  );
                } else if (paragraph.startsWith("|")) {
                  // Simple table rendering
                  const rows = paragraph
                    .split("\n")
                    .filter((row) => row.trim());
                  return (
                    <div
                      key={index}
                      className="overflow-x-auto my-6 border border-border rounded-lg"
                    >
                      <table className="w-full">
                        <tbody>
                          {rows.map((row, rowIndex) => (
                            <tr
                              key={rowIndex}
                              className={rowIndex % 2 === 0 ? "bg-backgroundSecondary" : ""}
                            >
                              {row.split("|").map((cell, cellIndex) => {
                                if (!cell.trim()) return null;
                                return (
                                  <td
                                    key={cellIndex}
                                    className="px-4 py-2 text-sm text-text border-r border-border last:border-r-0"
                                  >
                                    {cell.trim()}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                } else if (paragraph.trim().startsWith("-") || paragraph.trim().startsWith("✓")) {
                  // List items
                  return (
                    <ul key={index} className="my-4 space-y-2 ml-6">
                      {paragraph.split("\n").map((item, itemIndex) => (
                        <li key={itemIndex} className="text-textSecondary">
                          {item.trim()}
                        </li>
                      ))}
                    </ul>
                  );
                } else if (paragraph.trim().startsWith("✅") || paragraph.trim().startsWith("❌")) {
                  // Emoji lists
                  return (
                    <div key={index} className="my-4 space-y-2 ml-6">
                      {paragraph.split("\n").map((item, itemIndex) => (
                        <div key={itemIndex} className="text-textSecondary">
                          {item.trim()}
                        </div>
                      ))}
                    </div>
                  );
                }
                return (
                  <p key={index} className="text-textSecondary leading-relaxed my-4">
                    {paragraph}
                  </p>
                );
              })}
          </div>

          {/* Related Keywords */}
          <div className="bg-backgroundSecondary p-6 rounded-lg mb-12">
            <h3 className="font-semibold text-primary-900 mb-3">Related Topics:</h3>
            <div className="flex flex-wrap gap-2">
              {guide.keywords.split(",").map((keyword, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-primary-100 text-primary-700 text-sm rounded-full"
                >
                  {keyword.trim()}
                </span>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between pt-8 border-t border-border">
            {prevGuide ? (
              <a
                href={`/guides/${prevGuide.slug}/`}
                className="group px-4 py-3 bg-backgroundSecondary hover:bg-backgroundTertiary rounded-lg transition-colors text-left"
              >
                <p className="text-sm text-textTertiary mb-1">← Previous</p>
                <p className="font-semibold text-primary-900 group-hover:text-primary-600">
                  {prevGuide.title}
                </p>
              </a>
            ) : (
              <div />
            )}
            {nextGuide ? (
              <a
                href={`/guides/${nextGuide.slug}/`}
                className="group px-4 py-3 bg-backgroundSecondary hover:bg-backgroundTertiary rounded-lg transition-colors text-right"
              >
                <p className="text-sm text-textTertiary mb-1">Next →</p>
                <p className="font-semibold text-primary-900 group-hover:text-primary-600">
                  {nextGuide.title}
                </p>
              </a>
            ) : (
              <div />
            )}
          </div>
        </article>

        {/* CTA */}
        <div className="mt-16 text-center bg-primary-50 p-8 rounded-lg">
          <h3 className="text-2xl font-bold text-primary-900 mb-3">
            Ready to resize your exam photo?
          </h3>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
          >
            Start Resizing
          </a>
        </div>
      </main>
    </div>
  );
}
