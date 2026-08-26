import React from "react";
import { Link } from "./RouteLink.jsx";
import { resetConsent } from "./ConsentBanner.jsx";

export default function InfoPage({ content }) {
  return (
    <div className="info-page font-sans text-slate-900">
      <header className="info-header">
        <Link href="/" className="back-link">
          <img className="brand-logo info-brand-logo" src="/kbfit-logo.svg" alt="KBFit - Exact KB and dimensions for government forms" />
        </Link>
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
        <nav className="footer-links" aria-label="Site links">
          <Link href="/about/">About</Link>
          <Link href="/privacy-policy/">Privacy</Link>
          <Link href="/terms-of-service/">Terms</Link>
          <Link href="/contact/">Contact</Link>
        </nav>
        <button type="button" onClick={resetConsent}>Privacy choices</button>
        <span className="copyright">© 2026 KBFit. All rights reserved.</span>
      </footer>
    </div>
  );
}
