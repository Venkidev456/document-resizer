import React, { useEffect, useState } from "react";
import { getStoredConsent } from "./ConsentBanner.jsx";

const ADSENSE_CLIENT = import.meta.env.VITE_ADSENSE_CLIENT;
const ADSENSE_SLOT = import.meta.env.VITE_ADSENSE_SLOT;

export default function AdSlot() {
  const [consent, setConsent] = useState(getStoredConsent());
  useEffect(() => {
    const handleConsentChange = (event) => setConsent(event.detail);
    window.addEventListener("consentchange", handleConsentChange);
    return () => window.removeEventListener("consentchange", handleConsentChange);
  }, []);
  const enabled = Boolean(ADSENSE_CLIENT && ADSENSE_SLOT && consent === "accepted");

  useEffect(() => {
    if (!enabled || document.querySelector("script[data-kbfit-adsense]") || !ADSENSE_CLIENT) return;
    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.dataset.kbfitAdsense = "true";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`;
    document.head.appendChild(script);
  }, [enabled]);

  if (!enabled) return null;

  return (
    <section className="ad-slot" aria-label="Advertisements">
      <p>Advertisements</p>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={ADSENSE_SLOT}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
      <script>{`(window.adsbygoogle = window.adsbygoogle || []).push({});`}</script>
    </section>
  );
}
