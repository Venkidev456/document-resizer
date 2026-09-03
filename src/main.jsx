import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import DocumentResizer from "./DocumentResizer.jsx";
import InfoPage from "./components/InfoPage";
import FAQPage from "./components/FAQPage";
import GuidesPage from "./components/GuidesPage";
import GuideDetailPage from "./components/GuideDetailPage";
import ExamFinderPage from "./components/ExamFinderPage";
import FeaturesPage from "./components/FeaturesPage";
import NotFoundPage from "./components/NotFoundPage";
import ErrorPage from "./components/ErrorPage";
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

    // OpenGraph tags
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
    updateMetaTag('meta[property="og:type"]', {
      property: "og:type",
      content: currentRoute.ogType || "website",
    });
    updateMetaTag('meta[property="og:site_name"]', {
      property: "og:site_name",
      content: "KbSnap.in",
    });
    updateMetaTag('meta[property="og:locale"]', {
      property: "og:locale",
      content: "en_IN",
    });

    // OpenGraph image
    if (currentRoute.ogImage) {
      updateMetaTag('meta[property="og:image"]', {
        property: "og:image",
        content: currentRoute.ogImage,
      });
      updateMetaTag('meta[property="og:image:width"]', {
        property: "og:image:width",
        content: "1200",
      });
      updateMetaTag('meta[property="og:image:height"]', {
        property: "og:image:height",
        content: "630",
      });
      updateMetaTag('meta[property="og:image:type"]', {
        property: "og:image:type",
        content: "image/png",
      });
    }

    // Twitter Card tags
    updateMetaTag('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: currentRoute.twitterCard || "summary_large_image",
    });
    updateMetaTag('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: currentRoute.title,
    });
    updateMetaTag('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: currentRoute.metaDescription || "Resize and compress exam photographs and signatures locally in your browser.",
    });
    if (currentRoute.ogImage) {
      updateMetaTag('meta[name="twitter:image"]', {
        name: "twitter:image",
        content: currentRoute.ogImage,
      });
    }
    if (currentRoute.twitterCreator) {
      updateMetaTag('meta[name="twitter:creator"]', {
        name: "twitter:creator",
        content: currentRoute.twitterCreator,
      });
    }

    updateMetaTag('meta[name="robots"]', {
      name: "robots",
      content: "index,follow,max-image-preview:large",
    });

    updateJsonLd(currentRoute.schema);
  }, [route]);

  return (
    <>
      {route?.type === "info" ? (
        <InfoPage content={route} />
      ) : route?.type === "faq" ? (
        <FAQPage content={route} />
      ) : route?.type === "guides-list" ? (
        <GuidesPage />
      ) : route?.type === "guide" ? (
        <GuideDetailPage route={route} />
      ) : route?.type === "search" ? (
        <ExamFinderPage />
      ) : route?.type === "features" ? (
        <FeaturesPage />
      ) : route ? (
        <DocumentResizer initialPresetId={route?.presetId} route={route} />
      ) : (
        <NotFoundPage />
      )}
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
