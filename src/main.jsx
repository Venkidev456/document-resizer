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
    if (route?.title) document.title = route.title;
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
