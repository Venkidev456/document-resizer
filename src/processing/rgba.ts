// Pixel helpers shared by the TIFF and GIF tools. Pure functions, safe in workers and tests.

/** Box-filter downscale: averages every source pixel into its target pixel, so fine text and fax lines stay visible. */
export function downscaleRgba(rgba: Uint8ClampedArray, width: number, height: number, outWidth: number, outHeight: number) {
  if (outWidth === width && outHeight === height) return rgba;
  const sums = new Float64Array(outWidth * outHeight * 4);
  const counts = new Uint32Array(outWidth * outHeight);
  for (let y = 0; y < height; y += 1) {
    const ty = Math.min(outHeight - 1, Math.floor((y * outHeight) / height));
    for (let x = 0; x < width; x += 1) {
      const tx = Math.min(outWidth - 1, Math.floor((x * outWidth) / width));
      const t = ty * outWidth + tx;
      const s = (y * width + x) * 4;
      const alpha = rgba[s + 3];
      // Weight colour by alpha so transparent pixels don't darken edges.
      sums[t * 4] += rgba[s] * alpha;
      sums[t * 4 + 1] += rgba[s + 1] * alpha;
      sums[t * 4 + 2] += rgba[s + 2] * alpha;
      sums[t * 4 + 3] += alpha;
      counts[t] += 1;
    }
  }
  const out = new Uint8ClampedArray(outWidth * outHeight * 4);
  for (let t = 0; t < counts.length; t += 1) {
    const alphaSum = sums[t * 4 + 3];
    if (alphaSum > 0) {
      out[t * 4] = sums[t * 4] / alphaSum;
      out[t * 4 + 1] = sums[t * 4 + 1] / alphaSum;
      out[t * 4 + 2] = sums[t * 4 + 2] / alphaSum;
    }
    out[t * 4 + 3] = counts[t] ? alphaSum / counts[t] : 0;
  }
  return out;
}
