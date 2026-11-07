'use client';

// Opens a TIFF in a dedicated worker (one per document) and decodes pages on request. Falls back to the
// main thread when workers are unavailable. A request that runs past the timeout terminates the worker,
// so a damaged file can't freeze the tab forever.
import {
  MAX_CANVAS_PIXELS,
  TiffError,
  decodeTiffPage,
  flattenOnto,
  openTiff,
  type DecodedTiffPage,
  type OpenedTiff,
  type TiffPageInfo,
} from './tiff';

const REQUEST_TIMEOUT_MS = 60_000;

type Pending = { resolve: (value: any) => void; reject: (error: Error) => void; timer: ReturnType<typeof setTimeout> };

export interface TiffDocument {
  pages: TiffPageInfo[];
  decodePage(index: number, options?: { maxSide?: number | null; maxPixels?: number | null }): Promise<DecodedTiffPage>;
  close(): void;
}

function toError(data: { code?: string; message?: string }): Error {
  return data.code ? new TiffError(data.code as never, data.message ?? '') : new Error(data.message ?? 'This TIFF couldn’t be read.');
}

class WorkerTiffDocument implements TiffDocument {
  pages: TiffPageInfo[] = [];
  private worker: Worker;
  private nextId = 1;
  private pending = new Map<number, Pending>();
  private closed = false;
  private ready = false;

  constructor() {
    this.worker = new Worker(new URL('./tiff.worker.ts', import.meta.url), { type: 'module' });
    this.worker.onmessage = (event: MessageEvent) => {
      if (event.data?.ready) {
        this.ready = true;
        return;
      }
      const { id, ok, output } = event.data;
      const entry = this.pending.get(id);
      if (!entry) return;
      clearTimeout(entry.timer);
      this.pending.delete(id);
      if (ok) entry.resolve(output);
      else entry.reject(toError(event.data));
    };
    this.worker.onerror = (event) => {
      event.preventDefault?.();
      if (!this.ready) {
        const error = new Error('The TIFF decoder could not start in this browser.');
        error.name = 'WorkerStartError';
        this.fail(error);
        return;
      }
      this.fail(new Error('The TIFF decoder stopped unexpectedly. The file may be damaged or too large for this device.'));
    };
  }

  private fail(error: Error) {
    this.pending.forEach(({ reject, timer }) => {
      clearTimeout(timer);
      reject(error);
    });
    this.pending.clear();
    this.close();
  }

  private post<T>(message: Record<string, unknown>, transfer: Transferable[] = []): Promise<T> {
    if (this.closed) return Promise.reject(new Error('This TIFF was closed.'));
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.fail(new Error('Reading this TIFF timed out. The file may be damaged or too large for this device.'));
      }, REQUEST_TIMEOUT_MS);
      this.pending.set(id, { resolve, reject, timer });
      this.worker.postMessage({ id, ...message }, transfer);
    });
  }

  async open(buffer: ArrayBuffer) {
    const { pages } = await this.post<{ pages: TiffPageInfo[] }>({ type: 'open', buffer }, [buffer]);
    this.pages = pages;
  }

  decodePage(index: number, { maxSide = null, maxPixels = null }: { maxSide?: number | null; maxPixels?: number | null } = {}) {
    return this.post<DecodedTiffPage>({ type: 'page', index, maxSide, maxPixels });
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.worker.terminate();
  }
}

class MainThreadTiffDocument implements TiffDocument {
  pages: TiffPageInfo[];
  private buffer: ArrayBuffer | null;
  private opened: OpenedTiff | null;

  constructor(buffer: ArrayBuffer) {
    this.buffer = buffer;
    this.opened = openTiff(buffer);
    this.pages = this.opened.pages;
  }

  async decodePage(index: number, options: { maxSide?: number | null; maxPixels?: number | null } = {}) {
    if (!this.buffer || !this.opened) throw new Error('This TIFF was closed.');
    // Yield first so progress updates paint between pages.
    await new Promise((resolve) => setTimeout(resolve, 0));
    return decodeTiffPage(this.buffer, this.opened, index, options);
  }

  close() {
    this.buffer = null;
    this.opened = null;
  }
}

export async function openTiffDocument(file: Blob): Promise<TiffDocument> {
  if (typeof Worker !== 'undefined') {
    let doc: WorkerTiffDocument | null = null;
    try {
      doc = new WorkerTiffDocument();
      await doc.open(await file.arrayBuffer());
      return doc;
    } catch (error) {
      doc?.close();
      // Retry on the main thread only when the worker never started; a crash or timeout would freeze the tab there.
      if (doc && !(error instanceof Error && error.name === 'WorkerStartError')) throw error;
    }
  }
  return new MainThreadTiffDocument(await file.arrayBuffer());
}

export type TiffOutputFormat = 'jpeg' | 'png';

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}

/** Draws decoded RGBA on a canvas and encodes it. Returns null when the browser can't make a canvas this big. */
export async function encodeTiffPage(
  page: DecodedTiffPage,
  format: TiffOutputFormat,
  { background = [255, 255, 255] as [number, number, number], quality = 0.92 } = {}
): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = page.width;
  canvas.height = page.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const pixels = format === 'jpeg' && page.transparent ? flattenOnto(page.rgba, background) : page.rgba;
  try {
    ctx.putImageData(new ImageData(pixels as any, page.width, page.height), 0, 0);
    return await canvasToBlob(canvas, format === 'png' ? 'image/png' : 'image/jpeg', quality);
  } catch {
    return null;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export { MAX_CANVAS_PIXELS };
