import { MAX_FILE_READ_BYTES, RPC_ERROR_CODES } from '@comnipl/miloa-plugin-contract';
import { PluginRpcError, requestFileRange, type PluginClient } from './client';

export interface ReadFileOptions {
  /** Maximum file size in bytes. Defaults to 64 MiB. */
  maxBytes?: number;
  /** Stops reading between requests. */
  signal?: AbortSignal;
  onProgress?: (loaded: number, total: number) => void;
}

/** Reads a ready attachment into memory. Rejects with RangeError before reading bytes above the limit. */
export async function readFile(client: PluginClient, fileId: string, options: ReadFileOptions = {}): Promise<Blob> {
  const { maxBytes = 64 * 1024 * 1024, signal, onProgress } = options;
  signal?.throwIfAborted();
  const { files } = await client.request('files.get', { file_ids: [fileId] });
  signal?.throwIfAborted();
  const file = files[fileId];
  if (file?.status !== 'ready') throw new PluginRpcError(RPC_ERROR_CODES.apiError, 'File unavailable');
  if (Number.isNaN(maxBytes) || file.size > maxBytes) throw new RangeError(`File exceeds the limit of ${maxBytes} bytes`);

  const parts: ArrayBuffer[] = [];
  for (let offset = 0; offset < file.size; offset += MAX_FILE_READ_BYTES) {
    const length = Math.min(MAX_FILE_READ_BYTES, file.size - offset);
    const { data } = await requestFileRange(client, { file_id: fileId, offset, length }, signal);
    signal?.throwIfAborted();
    if (data.byteLength !== length) throw new PluginRpcError(RPC_ERROR_CODES.apiError, 'Incomplete file range');
    parts.push(data);
    onProgress?.(offset + length, file.size);
    signal?.throwIfAborted();
  }
  return new Blob(parts, { type: file.content_type });
}
