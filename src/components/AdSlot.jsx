import React from "react";
import { getStoredConsent } from "./ConsentBanner.jsx";

const ADSENSE_CLIENT = import.meta.env.VITE_ADSENSE_CLIENT;
const ADSENSE_SLOT = import.meta.env.VITE_ADSENSE_SLOT;

export default function AdSlot() {
  const consent = getStoredConsent();
  const enabled = Boolean(ADSENSE_CLIENT && ADSENSE_SLOT && consent === "accepted");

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
    </section>
  );
}
