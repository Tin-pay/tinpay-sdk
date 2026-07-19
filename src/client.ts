import { createHmac } from 'node:crypto';
import {
  parseApiError,
  TinPayError,
  TinPayNetworkError,
  TinPayTimeoutError,
} from './errors.js';
import type {
  HttpMethod,
  JsonObject,
  SignedRequest,
  TinPayClientOptions,
} from './types/common.js';

export const DEFAULT_BASE_URL = 'https://tinpay.dev/v1';
export const DEFAULT_TIMEOUT_MS = 30_000;
export const DEFAULT_MAX_RETRIES = 2;
export const SDK_VERSION = '1.0.0';
export const USER_AGENT = `TinPay-SDK/node/${SDK_VERSION}`;

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

function buildQueryString(query?: Record<string, string | number | boolean | undefined>): string {
  if (!query) return '';

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue;
    params.append(key, String(value));
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : '';
}

function buildPath(path: string, query?: Record<string, string | number | boolean | undefined>): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizedPath}${buildQueryString(query)}`;
}

function serializeBody(body?: JsonObject): string {
  return JSON.stringify(body ?? {});
}

export function signRequest(
  apiSecret: string,
  method: HttpMethod,
  pathWithQuery: string,
  body?: JsonObject,
  timestamp = Date.now().toString(),
): { timestamp: string; signature: string; bodyString: string } {
  const bodyString = serializeBody(body);
  const payload = `${timestamp}\n${method}\n${pathWithQuery}\n${bodyString}`;
  const signature = createHmac('sha256', apiSecret).update(payload).digest('hex');
  return { timestamp, signature, bodyString };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function parseRetryAfterMs(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) {
    return Math.max(0, seconds * 1000);
  }
  const date = Date.parse(value);
  if (!Number.isNaN(date)) {
    return Math.max(0, date - Date.now());
  }
  return undefined;
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

function shouldRetryRequest(request: SignedRequest, attempt: number, maxRetries: number): boolean {
  if (attempt >= maxRetries) return false;
  if (request.retry === false) return false;
  if (request.method === 'GET') return true;
  if (request.method === 'POST' && request.path === '/orders' && request.idempotencyKey) {
    return true;
  }
  return false;
}

export class TinPayClient {
  readonly apiKey: string;
  private readonly apiSecret: string;
  readonly baseUrl: string;
  readonly timeout: number;
  readonly maxRetries: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: TinPayClientOptions) {
    if (!options.apiKey?.trim()) {
      throw new TinPayError('apiKey is required.', {
        status: 400,
        code: 'SDK_VALIDATION_ERROR',
      });
    }
    if (!options.apiSecret?.trim()) {
      throw new TinPayError('apiSecret is required.', {
        status: 400,
        code: 'SDK_VALIDATION_ERROR',
      });
    }

    this.apiKey = options.apiKey.trim();
    this.apiSecret = options.apiSecret.trim();
    this.baseUrl = normalizeBaseUrl(options.baseUrl ?? DEFAULT_BASE_URL);
    this.timeout = options.timeout ?? DEFAULT_TIMEOUT_MS;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
    this.fetchImpl = options.fetch ?? fetch;
  }

  async request<T>(request: SignedRequest): Promise<T> {
    const pathWithQuery = buildPath(request.path, request.query);
    const url = `${this.baseUrl}${pathWithQuery}`;
    const signingPath = new URL(url).pathname + new URL(url).search;
    let attempt = 0;

    while (true) {
      attempt += 1;
      const { timestamp, signature, bodyString } = signRequest(
        this.apiSecret,
        request.method,
        signingPath,
        request.body,
      );

      const headers: Record<string, string> = {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': USER_AGENT,
        'X-API-Key': this.apiKey,
        'X-Timestamp': timestamp,
        'X-Signature': signature,
      };

      if (request.idempotencyKey) {
        headers['Idempotency-Key'] = request.idempotencyKey;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      try {
        const init: RequestInit = {
          method: request.method,
          headers,
          signal: controller.signal,
        };
        if (request.method !== 'GET' && request.method !== 'DELETE') {
          init.body = bodyString;
        }

        const response = await this.fetchImpl(url, init);

        const rawBody = await response.text();
        const responseHeaders = Object.fromEntries(response.headers.entries());

        if (!response.ok) {
          let payload: unknown;
          try {
            payload = rawBody ? JSON.parse(rawBody) : undefined;
          } catch {
            payload = undefined;
          }

          const error = parseApiError(response.status, payload, responseHeaders, rawBody);
          if (
            shouldRetryRequest(request, attempt, this.maxRetries) &&
            isRetryableStatus(response.status)
          ) {
            const retryAfter = parseRetryAfterMs(response.headers.get('retry-after'));
            await sleep(retryAfter ?? 250 * attempt + Math.floor(Math.random() * 100));
            continue;
          }
          throw error;
        }

        if (!rawBody) {
          return undefined as T;
        }

        try {
          return JSON.parse(rawBody) as T;
        } catch {
          throw new TinPayError('Invalid JSON response from TinPay API.', {
            status: response.status,
            code: 'SDK_INVALID_RESPONSE',
            headers: responseHeaders,
            rawBody,
          });
        }
      } catch (error) {
        if (error instanceof TinPayError) {
          throw error;
        }

        if (error instanceof Error && error.name === 'AbortError') {
          if (shouldRetryRequest(request, attempt, this.maxRetries)) {
            await sleep(250 * attempt + Math.floor(Math.random() * 100));
            continue;
          }
          throw new TinPayTimeoutError();
        }

        if (shouldRetryRequest(request, attempt, this.maxRetries)) {
          await sleep(250 * attempt + Math.floor(Math.random() * 100));
          continue;
        }

        throw new TinPayNetworkError(
          error instanceof Error ? error.message : 'Network request failed.',
          error,
        );
      } finally {
        clearTimeout(timeoutId);
      }
    }
  }
}

export { buildPath, buildQueryString, serializeBody };
