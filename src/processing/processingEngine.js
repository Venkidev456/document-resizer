export function canvasToJpeg(canvas, quality) {
  if (typeof canvas.convertToBlob === "function") {
    return canvas.convertToBlob({ type: "image/jpeg", quality });
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("The browser could not encode this image as JPEG."));
    }, "image/jpeg", quality);
  });
}

export function processImageInWorker({ bitmap, crop, targetWidth, targetHeight, minKB, maxKB, rotation = 0 }) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./image.worker.js", import.meta.url), { type: "module" });
    worker.onmessage = (event) => {
      worker.terminate();
      if (event.data.error) reject(new Error(event.data.error));
      else resolve({ ...event.data, blob: new Blob([event.data.buffer], { type: "image/jpeg" }) });
    };
    worker.onerror = (event) => {
      worker.terminate();
      reject(event.error || new Error("Worker processing failed."));
    };
    worker.postMessage({ bitmap, crop, targetWidth, targetHeight, minKB, maxKB, rotation }, [bitmap]);
  });
}

export function getRotatedDrawRect(targetWidth, targetHeight, rotation) {
  const rotatedWidth = rotation % 180 === 0 ? targetWidth : targetHeight;
  const rotatedHeight = rotation % 180 === 0 ? targetHeight : targetWidth;
  const fitScale = Math.min(targetWidth / rotatedWidth, targetHeight / rotatedHeight);
  return { width: rotatedWidth * fitScale, height: rotatedHeight * fitScale };
}

export function fillOpaqueBackground(context, width, height, color = "#FFFFFF") {
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
}

/** Applies brightness (-100..100) and contrast (-100..100) to pixel data in place. No-op at 0/0. */
export function applyBrightnessContrast(imageData, brightness = 0, contrast = 0) {
  if (!brightness && !contrast) return imageData;
  const data = imageData.data;
  const brightnessOffset = brightness * 2.55;
  const contrastFactor = (259 * (contrast + 255)) / (255 * (259 - contrast));
  for (let i = 0; i < data.length; i += 4) {
    for (let channel = 0; channel < 3; channel += 1) {
      const withBrightness = data[i + channel] + brightnessOffset;
      const withContrast = contrastFactor * (withBrightness - 128) + 128;
      data[i + channel] = Math.max(0, Math.min(255, withContrast));
    }
  }
  return imageData;
}

/** Washes grey paper-shadow pixels at/above the luminance threshold to white and darkens ink strokes below it. */
export function applySignatureCleanup(imageData, threshold = 235) {
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const luminance = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (luminance >= threshold) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    } else {
      data[i] = Math.max(0, data[i] * 0.85);
      data[i + 1] = Math.max(0, data[i + 1] * 0.85);
      data[i + 2] = Math.max(0, data[i + 2] * 0.85);
    }
  }
  return imageData;
}

export function drawSlate(context, width, height, candidateName = "", dateOfPhoto = "") {
  const slateHeight = Math.round(height * 0.22);
  context.fillStyle = "#000000";
  context.fillRect(0, 0, width, slateHeight);
  context.fillStyle = "#FFFFFF";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `bold ${Math.round(slateHeight * 0.36)}px sans-serif`;
  context.fillText(candidateName.toUpperCase(), width / 2, slateHeight * 0.34);
  context.font = `${Math.round(slateHeight * 0.28)}px sans-serif`;
  context.fillText(dateOfPhoto ? `DOP: ${dateOfPhoto}` : "", width / 2, slateHeight * 0.76);
}
export function validateImageFile(file, maxSizeMB = 20) {
  if (!file) return "Choose an image to continue.";
  if (!file.type.startsWith("image/")) return "Please choose a JPG, PNG, or other image file.";
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `That image is larger than ${maxSizeMB} MB. Choose a smaller file.`;
  }
  return "";
}

export async function compressToTarget(canvas, minKB, maxKB, settings = {}) {
  const minBytes = minKB * 1024;
  const maxBytes = maxKB * 1024;
  const maxIterations = settings.maxIterations || 12;
  const tolerance = settings.tolerance || 0.01;
  let qualityLow = 0.02;
  let qualityHigh = 1;
  let iterations = 0;
  let best = null;
  let bestQuality = qualityLow;
  let bestDistance = Number.POSITIVE_INFINITY;

  while (iterations < maxIterations && qualityHigh - qualityLow > tolerance) {
    iterations += 1;
    const quality = (qualityLow + qualityHigh) / 2;
    const blob = await canvasToJpeg(canvas, quality);
    const distance = blob.size < minBytes
      ? minBytes - blob.size
      : blob.size > maxBytes
        ? blob.size - maxBytes
        : 0;

    if (distance < bestDistance || (distance === bestDistance && quality > bestQuality)) {
      best = blob;
      bestQuality = quality;
      bestDistance = distance;
    }

    if (blob.size > maxBytes) qualityHigh = quality;
    else if (blob.size < minBytes) qualityLow = quality;
    else break;
  }

  if (!best) {
    best = await canvasToJpeg(canvas, qualityLow);
  }

  return {
    blob: best,
    quality: bestQuality,
    iterations,
    sizeBytes: best.size,
    sizeKB: best.size / 1024,
    sizeValid: best.size >= minBytes && best.size <= maxBytes,
  };
}

export function getSizeState(sizeKB, minKB, maxKB) {
  if (sizeKB < minKB || sizeKB > maxKB) return "bad";
  const warningBand = (maxKB - minKB) * 0.08;
  if (sizeKB - minKB < warningBand || maxKB - sizeKB < warningBand) return "warn";
  return "good";
}
