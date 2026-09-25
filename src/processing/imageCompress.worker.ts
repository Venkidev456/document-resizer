// Dedicated worker: runs image compression off the main thread so the page stays responsive
// during large batches. Requires OffscreenCanvas; the runner falls back to the main thread otherwise.
import { compressImage, type CompressImageOptions, type CompressInput } from './imageCompress';

// tsconfig lib is DOM-only, so `self` types as Window here.
const workerSelf: any = self;

interface Request {
  id: number;
  item: CompressInput;
  options: CompressImageOptions;
}

workerSelf.onmessage = async (event: MessageEvent<Request>) => {
  const { id, item, options } = event.data;
  try {
    const output = await compressImage(item, options);
    workerSelf.postMessage({ id, ok: true, output });
  } catch (error) {
    workerSelf.postMessage({ id, ok: false, message: error instanceof Error ? error.message : 'Compression failed.' });
  }
};
