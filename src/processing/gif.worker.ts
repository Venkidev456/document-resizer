// Dedicated worker for the GIF compressor. Compressing a long animation can take many seconds, so it
// runs here; the runner terminates the worker to cancel.
import { GifError, compressGif, openGif, type GifCompressOptions } from './gif';

// tsconfig lib is DOM-only, so `self` types as Window here.
const workerSelf: any = self;

type Request = { type: 'inspect'; buffer: ArrayBuffer } | { type: 'compress'; buffer: ArrayBuffer; options: GifCompressOptions };

function fail(error: unknown) {
  workerSelf.postMessage({
    type: 'error',
    code: error instanceof GifError ? error.code : undefined,
    message: error instanceof Error ? error.message : 'This GIF couldn’t be processed.',
  });
}

workerSelf.onmessage = async (event: MessageEvent<Request>) => {
  const request = event.data;
  try {
    const opened = openGif(request.buffer);
    if (request.type === 'inspect') {
      workerSelf.postMessage({ type: 'done', output: opened.info });
      return;
    }
    const result = await compressGif(opened, request.options, {
      onProgress: (done, total) => workerSelf.postMessage({ type: 'progress', done, total }),
    });
    workerSelf.postMessage({ type: 'done', output: result }, [result.bytes.buffer]);
  } catch (error) {
    fail(error);
  }
};

workerSelf.postMessage({ type: 'ready' });
