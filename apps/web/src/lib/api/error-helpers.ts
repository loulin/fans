import type { ApiError } from '@fans/api-client';

export interface ApiClientError {
  status?: number;
  body?: unknown;
}

export const isApiClientError = (error: unknown): error is ApiClientError =>
  typeof error === 'object' && error !== null && ('status' in error || 'body' in error);

export const parseApiErrorBody = (body: unknown): Partial<ApiError> | undefined => {
  if (typeof body !== 'object' || body === null) {
    return undefined;
  }

  const candidate = body as Partial<ApiError>;
  if (
    (candidate.code && typeof candidate.code !== 'string') ||
    (candidate.message && typeof candidate.message !== 'string')
  ) {
    return undefined;
  }

  return candidate;
};
