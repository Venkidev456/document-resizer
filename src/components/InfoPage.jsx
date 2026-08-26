import React from "react";
import { Link } from "./RouteLink.jsx";

export default function InfoPage({ content }) {
  return (
    <div className="info-page font-sans text-slate-900">
      <header className="info-header">
        <Link href="/" className="back-link">Document Resizer</Link>
        <p className="eyebrow">{content.eyebrow}</p>
        <h1 className="font-display">{content.title}</h1>
      </header>
      <main className="info-content">
        {content.sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
      </main>
      <footer className="info-footer">
        <Link href="/">Open the resizer</Link>
      </footer>
    </div>
  );
}
