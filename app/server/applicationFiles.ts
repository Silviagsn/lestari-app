import { applicationFileMaxBytes, isPdfFile } from '../utils/applicationFiles';

const maxUploadBytes = applicationFileMaxBytes * 2 + 64 * 1024;

export async function readApplicationForm(request: Request): Promise<FormData | null> {
  if (Number(request.headers.get('content-length')) > maxUploadBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Missing form');
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxUploadBytes) {
        await reader.cancel().catch(() => undefined);
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const upload = Buffer.concat(chunks, length);
  return new Response(new Uint8Array(upload), {
    headers: { 'Content-Type': request.headers.get('content-type') ?? '' },
  }).formData();
}

export async function readApplicationPdf(file: FormDataEntryValue | null) {
  if (file === null) return null;
  if (typeof file === 'string' || !isPdfFile(file) || file.size < 5 || file.size > applicationFileMaxBytes) {
    throw new Error('Invalid PDF');
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.toString('ascii', 0, 5) !== '%PDF-') throw new Error('Invalid PDF signature');
  const name = file.name.replace(/[\u0000-\u001f\u007f/\\]/g, '_');
  return { bytes, name: Array.from(name.slice(0, -4)).slice(0, 120).join('') + '.pdf' };
}
