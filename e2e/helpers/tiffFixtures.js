// Builds small uncompressed TIFF files for tests: multi-page, RGB or RGBA, any orientation,
// optional thumbnail directories and a deliberately looping page chain.

/**
 * @typedef {{ width: number, height: number, channels?: 3 | 4, orientation?: number, thumbnail?: boolean,
 *   pixel?: (x: number, y: number) => number[] }} TiffPageSpec
 * @param {{ pages: TiffPageSpec[], bigEndian?: boolean, loop?: boolean }} spec
 * @returns {Uint8Array}
 */
export function makeTiff({ pages, bigEndian = false, loop = false }) {
  const le = !bigEndian;
  const chunks = [];
  let size = 8;
  const layout = pages.map((page) => {
    const channels = page.channels ?? 3;
    const tags = [
      [254, 4, [page.thumbnail ? 1 : 0]],
      [256, 4, [page.width]],
      [257, 4, [page.height]],
      [258, 3, Array(channels).fill(8)],
      [259, 3, [1]],
      [262, 3, [2]],
      [273, 4, [0]],
      ...(page.orientation ? [[274, 3, [page.orientation]]] : []),
      [277, 3, [channels]],
      [278, 4, [page.height]],
      [279, 4, [page.width * page.height * channels]],
      [284, 3, [1]],
      ...(channels === 4 ? [[338, 3, [2]]] : []),
    ];
    const ifdOffset = size;
    const ifdSize = 2 + tags.length * 12 + 4;
    const extraOffset = ifdOffset + ifdSize;
    const extraSize = channels > 2 ? channels * 2 : 0;
    const dataOffset = extraOffset + extraSize;
    const dataSize = page.width * page.height * channels;
    size = dataOffset + dataSize + (dataSize % 2);
    return { page, channels, tags, ifdOffset, extraOffset, dataOffset, dataSize };
  });

  const bytes = new Uint8Array(size);
  const view = new DataView(bytes.buffer);
  bytes[0] = bytes[1] = le ? 0x49 : 0x4d;
  view.setUint16(2, 42, le);
  view.setUint32(4, layout[0].ifdOffset, le);

  layout.forEach((item, index) => {
    const { page, channels, tags, ifdOffset, extraOffset, dataOffset } = item;
    view.setUint16(ifdOffset, tags.length, le);
    tags.forEach(([tag, type, values], i) => {
      const entry = ifdOffset + 2 + i * 12;
      view.setUint16(entry, tag, le);
      view.setUint16(entry + 2, type, le);
      view.setUint32(entry + 4, values.length, le);
      const value = tag === 273 ? [dataOffset] : values;
      if (type === 3 && value.length > 2) {
        view.setUint32(entry + 8, extraOffset, le);
        value.forEach((v, j) => view.setUint16(extraOffset + j * 2, v, le));
      } else if (type === 3) {
        value.forEach((v, j) => view.setUint16(entry + 8 + j * 2, v, le));
      } else {
        view.setUint32(entry + 8, value[0], le);
      }
    });
    const next = index + 1 < layout.length ? layout[index + 1].ifdOffset : loop ? layout[0].ifdOffset : 0;
    view.setUint32(ifdOffset + 2 + tags.length * 12, next, le);

    const pixel = page.pixel ?? (() => [255, 0, 0, 255]);
    let o = dataOffset;
    for (let y = 0; y < page.height; y += 1) {
      for (let x = 0; x < page.width; x += 1) {
        const px = pixel(x, y);
        for (let c = 0; c < channels; c += 1) bytes[o++] = px[c] ?? 255;
      }
    }
  });
  chunks.push(bytes);
  return bytes;
}
