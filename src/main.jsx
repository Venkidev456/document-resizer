import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import DocumentResizer from "./DocumentResizer.jsx";
import InfoPage from "./components/InfoPage";
import ConsentBanner from "./components/ConsentBanner";
import InstallPrompt from "./components/InstallPrompt.jsx";
import { getRouteForPath } from "./data/routes.js";
import "./index.css";

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js"));
}

function updateMetaTag(selector, attributes) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    document.head.appendChild(tag);
  }
  Object.entries(attributes).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") {
      tag.removeAttribute(key);
    } else {
      tag.setAttribute(key, value);
    }
  });
  return tag;
}

function updateJsonLd(schema) {
  if (!schema) return;
  let script = document.head.querySelector("script[data-seo-schema]");
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-seo-schema", "true");
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schema);
}

function App() {
  const [route, setRoute] = useState(() => getRouteForPath(window.location.pathname));

  useEffect(() => {
    function handleNavigation() {
      setRoute(getRouteForPath(window.location.pathname));
    }
    window.addEventListener("popstate", handleNavigation);
    return () => window.removeEventListener("popstate", handleNavigation);
  }, []);

  useEffect(() => {
    const currentRoute = route || getRouteForPath(window.location.pathname) || getRouteForPath("/");
    if (!currentRoute) return;

    document.title = currentRoute.title;

    updateMetaTag('meta[name="description"]', {
      name: "description",
      content: currentRoute.metaDescription || "Resize and compress exam photographs and signatures locally in your browser.",
    });

    updateMetaTag('meta[name="keywords"]', {
      name: "keywords",
      content: currentRoute.keywords || "exam photo resizer, signature resize, KbSnap.in",
    });

    const canonicalPath = currentRoute.canonicalPath || window.location.pathname || "/";
    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.rel = "canonical";
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = `https://kbsnap.in${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;

    updateMetaTag('meta[property="og:title"]', {
      property: "og:title",
      content: currentRoute.title,
    });
    updateMetaTag('meta[property="og:description"]', {
      property: "og:description",
      content: currentRoute.metaDescription || "Resize and compress exam photographs and signatures locally in your browser.",
    });
    updateMetaTag('meta[property="og:url"]', {
      property: "og:url",
      content: `https://kbsnap.in${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`,
    });

    updateMetaTag('meta[name="robots"]', {
      name: "robots",
      content: "index,follow,max-image-preview:large",
    });

    updateJsonLd(currentRoute.schema);
  }, [route]);

  return (
    <>
      {route?.type === "info" ? <InfoPage content={route} /> : <DocumentResizer initialPresetId={route?.presetId} route={route} />}
      <ConsentBanner />
      <InstallPrompt />
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
