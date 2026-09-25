/** Triggers a browser download for a locally generated file. */
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Some mobile browsers start the download asynchronously; revoke after they've read it.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  if (bytes >= 10 * 1024) return `${Math.round(bytes / 1024)}KB`;
  return `${(bytes / 1024).toFixed(1)}KB`;
}

/** Percentage saved, rounded; negative when the output grew. */
export function percentSaved(originalBytes: number, outputBytes: number): number {
  if (originalBytes <= 0) return 0;
  return Math.round((1 - outputBytes / originalBytes) * 100);
}
