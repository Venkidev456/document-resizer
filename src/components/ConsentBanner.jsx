import React, { useEffect, useState } from "react";

const CONSENT_KEY = "document-resizer-consent";

export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(localStorage.getItem(CONSENT_KEY) === null);
    const handleConsentReset = () => setVisible(true);
    window.addEventListener("consentreset", handleConsentReset);
    return () => window.removeEventListener("consentreset", handleConsentReset);
  }, []);

  function choose(value) {
    localStorage.setItem(CONSENT_KEY, value);
    setVisible(false);
    window.dispatchEvent(new CustomEvent("consentchange", { detail: value }));
  }

  if (!visible) return null;

  return (
    <aside className="consent-banner" aria-label="Privacy choices">
      <div>
        <strong>Privacy choices</strong>
        <p>Image processing stays on your device. Optional analytics and advertising services are off until you choose.</p>
      </div>
      <div className="consent-actions">
        <button type="button" onClick={() => choose("rejected")}>Use essential only</button>
        <button type="button" onClick={() => choose("accepted")}>Allow optional services</button>
      </div>
    </aside>
  );
}

export function getStoredConsent() {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem(CONSENT_KEY);
}

export function resetConsent() {
  if (typeof localStorage !== "undefined") localStorage.removeItem(CONSENT_KEY);
  window.dispatchEvent(new Event("consentreset"));
}
