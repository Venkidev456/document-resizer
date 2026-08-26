import React, { useEffect, useState } from "react";

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    function handleInstallAvailable(event) {
      event.preventDefault();
      setInstallEvent(event);
    }
    window.addEventListener("beforeinstallprompt", handleInstallAvailable);
    return () => window.removeEventListener("beforeinstallprompt", handleInstallAvailable);
  }, []);

  async function install() {
    if (!installEvent) return;
    await installEvent.prompt();
    setInstallEvent(null);
  }

  if (!installEvent || dismissed) return null;

  return (
    <aside className="install-prompt" aria-label="Install application">
      <div>
        <strong>Keep the resizer handy</strong>
        <p>Install this tool for quicker access on your device.</p>
      </div>
      <div className="install-actions">
        <button type="button" onClick={() => setDismissed(true)}>Later</button>
        <button type="button" onClick={install}>Install</button>
      </div>
    </aside>
  );
}
