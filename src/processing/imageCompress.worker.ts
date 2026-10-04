// Dedicated worker: runs image compression off the main thread so the page stays responsive
// during large batches. Requires OffscreenCanvas; the runner falls back to the main thread otherwise.
import { compressBitmap, compressImage, type CompressImageOptions, type CompressInput, type CompressMode, type OutputMime } from './imageCompress';

// tsconfig lib is DOM-only, so `self` types as Window here.
const workerSelf: any = self;

type Request =
  | { id: number; kind?: 'image'; item: CompressInput; options: CompressImageOptions }
  // An already-decoded bitmap (e.g. a rendered PDF page), transferred here; the worker closes it.
  | { id: number; kind: 'bitmap'; bitmap: ImageBitmap; mime: OutputMime; mode: CompressMode };

async function run(request: Request) {
  if (request.kind !== 'bitmap') return compressImage(request.item, request.options);
  try {
    return await compressBitmap(request.bitmap, request.mime, request.mode, null);
  } finally {
    request.bitmap.close();
  }
}

workerSelf.onmessage = async (event: MessageEvent<Request>) => {
  const { id } = event.data;
  try {
    const output = await run(event.data);
    workerSelf.postMessage({ id, ok: true, output });
  } catch (error) {
    workerSelf.postMessage({ id, ok: false, message: error instanceof Error ? error.message : 'Compression failed.' });
  }
};
