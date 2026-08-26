import { compressToTarget } from "./processingEngine.js";

self.onmessage = async (event) => {
  const { bitmap, crop, targetWidth, targetHeight, minKB, maxKB, rotation = 0 } = event.data;
  try {
    const canvas = new OffscreenCanvas(targetWidth, targetHeight);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not obtain an OffscreenCanvas context.");

    context.fillStyle = "#FFFFFF";
    context.fillRect(0, 0, targetWidth, targetHeight);
    context.save();
    context.translate(targetWidth / 2, targetHeight / 2);
    context.rotate((rotation * Math.PI) / 180);
    const rotatedWidth = rotation % 180 === 0 ? targetWidth : targetHeight;
    const rotatedHeight = rotation % 180 === 0 ? targetHeight : targetWidth;
    const fitScale = Math.min(targetWidth / rotatedWidth, targetHeight / rotatedHeight);
    context.drawImage(
      bitmap,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      -(rotatedWidth * fitScale) / 2,
      -(rotatedHeight * fitScale) / 2,
      rotatedWidth * fitScale,
      rotatedHeight * fitScale,
    );
    context.restore();
    bitmap.close();

    const result = await compressToTarget(canvas, minKB, maxKB);
    const buffer = await result.blob.arrayBuffer();
    self.postMessage({ ...result, buffer, width: targetWidth, height: targetHeight }, [buffer]);
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "Worker processing failed." });
  }
};
