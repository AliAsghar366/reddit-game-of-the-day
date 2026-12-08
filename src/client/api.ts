// Typed fetch wrapper for the /api routes.
import type { ApiResponse } from '../shared/types';
import { devHeaders } from './platform';

export class ApiError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

const call = async <T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> => {
  const init: RequestInit = { method, headers: { 'content-type': 'application/json', ...devHeaders() } };
  if (body !== undefined) init.body = JSON.stringify(body);
  let res: Response;
  try {
    res = await fetch(`/api${path}`, init);
  } catch {
    throw new ApiError('offline', 'You seem to be offline. Your progress is saved; try again in a moment.');
  }
  let json: ApiResponse<T>;
  try {
    json = (await res.json()) as ApiResponse<T>;
  } catch {
    throw new ApiError('bad_response', 'The server sent something unexpected.');
  }
  if (!json.ok) throw new ApiError(json.error.code, json.error.message);
  return json.data;
};

export const get = <T>(path: string) => call<T>('GET', path);
export const post = <T>(path: string, body: unknown) => call<T>('POST', path, body);
