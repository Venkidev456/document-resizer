// Dedicated worker for the TIFF converter: decoding a large or compressed TIFF can take seconds, so it
// runs here to keep the page responsive. The runner terminates it if a damaged file hangs.
import { TiffError, decodeTiffPage, openTiff, type OpenedTiff } from './tiff';

// tsconfig lib is DOM-only, so `self` types as Window here.
const workerSelf: any = self;

type Request =
  | { id: number; type: 'open'; buffer: ArrayBuffer }
  | { id: number; type: 'page'; index: number; maxSide: number | null; maxPixels: number | null };

let buffer: ArrayBuffer | null = null;
let opened: OpenedTiff | null = null;

workerSelf.onmessage = (event: MessageEvent<Request>) => {
  const request = event.data;
  try {
    if (request.type === 'open') {
      buffer = request.buffer;
      opened = openTiff(buffer);
      workerSelf.postMessage({ id: request.id, ok: true, output: { pages: opened.pages } });
      return;
    }
    if (!buffer || !opened) throw new TiffError('no_pages', 'No TIFF is open.');
    const page = decodeTiffPage(buffer, opened, request.index, { maxSide: request.maxSide, maxPixels: request.maxPixels });
    workerSelf.postMessage({ id: request.id, ok: true, output: page }, [page.rgba.buffer]);
  } catch (error) {
    workerSelf.postMessage({
      id: request.id,
      ok: false,
      code: error instanceof TiffError ? error.code : undefined,
      message: error instanceof Error ? error.message : 'This TIFF couldn’t be read.',
    });
  }
};

// Tells the runner the script loaded, so a later error is a decode failure rather than a start-up failure.
workerSelf.postMessage({ ready: true });
