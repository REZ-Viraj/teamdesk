const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const FALLBACK_ERROR_MESSAGE = 'Something went wrong. Please try again.';

export type ApiErrorDetail = {
  field: string;
  messages: string[];
};

type ApiErrorResponse = {
  statusCode?: unknown;
  message?: unknown;
  details?: unknown;
};

export class ApiError extends Error {
  readonly status: number;
  readonly details?: ApiErrorDetail[];

  constructor(status: number, message: string, details?: ApiErrorDetail[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

type RequestOptions = Omit<RequestInit, 'method' | 'body'>;

type GetOptions = RequestOptions & {
  params?: Record<string, string | number | boolean | null | undefined>;
};

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(
  handler: UnauthorizedHandler | null,
): void {
  unauthorizedHandler = handler;
}

function buildQueryString(params?: GetOptions['params']): string {
  if (!params) {
    return '';
  }

  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }

    searchParams.set(key, String(value));
  }

  const query = searchParams.toString();

  return query ? `?${query}` : '';
}

function isApiErrorDetail(value: unknown): value is ApiErrorDetail {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const detail = value as Record<string, unknown>;

  return (
    typeof detail.field === 'string' &&
    Array.isArray(detail.messages) &&
    detail.messages.every((message: unknown) => typeof message === 'string')
  );
}

function parseErrorDetails(value: unknown): ApiErrorDetail[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const details = value.filter(isApiErrorDetail);

  return details.length > 0 ? details : undefined;
}

function shouldSkipUnauthorizedHandler(path: string): boolean {
  const pathname = path.split('?')[0].replace(/\/+$/, '');

  return (
    pathname.endsWith('/auth/login') || pathname.endsWith('/auth/register')
  );
}

async function request<T>(
  path: string,
  method: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;

  let response: Response;

  try {
    response = await fetch(url, {
      ...options,
      method,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(0, FALLBACK_ERROR_MESSAGE);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.ok) {
    let errorBody: ApiErrorResponse = {};

    try {
      const parsed: unknown = await response.json();

      if (typeof parsed === 'object' && parsed !== null) {
        errorBody = parsed as ApiErrorResponse;
      }
    } catch {
      // Keep the fallback message for non-JSON error responses.
    }

    const status =
      typeof errorBody.statusCode === 'number'
        ? errorBody.statusCode
        : response.status;

    const message =
      typeof errorBody.message === 'string'
        ? errorBody.message
        : FALLBACK_ERROR_MESSAGE;

    const details = parseErrorDetails(errorBody.details);

    const error = new ApiError(status, message, details);

    if (response.status === 401 && !shouldSkipUnauthorizedHandler(path)) {
      unauthorizedHandler?.();
    }

    throw error;
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError(response.status, FALLBACK_ERROR_MESSAGE);
  }
}

export const apiClient = {
  get<T>(path: string, options: GetOptions = {}): Promise<T> {
    const { params, ...requestOptions } = options;

    return request<T>(
      `${path}${buildQueryString(params)}`,
      'GET',
      undefined,
      requestOptions,
    );
  },

  post<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, 'POST', body);
  },

  patch<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, 'PATCH', body);
  },

  delete(path: string): Promise<void> {
    return request<void>(path, 'DELETE');
  },
};
