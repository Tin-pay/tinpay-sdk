import type { JsonObject } from './types/common.js';

export type TinPayErrorCode =
  | 'MISSING_AUTH_HEADERS'
  | 'REQUEST_EXPIRED'
  | 'INVALID_API_KEY'
  | 'API_ACCESS_DISABLED'
  | 'INVALID_SIGNATURE'
  | 'INVALID_AMOUNT'
  | 'WALLET_CODE_REQUIRED'
  | 'WALLET_NOT_FOUND'
  | 'NETWORK_MISMATCH'
  | 'NETWORK_DISABLED'
  | 'WALLET_NOT_READY'
  | 'UNIQUE_AMOUNT_CONFLICT'
  | 'INSUFFICIENT_BALANCE'
  | 'INVALID_IDEMPOTENCY_KEY'
  | 'IDEMPOTENCY_PAYLOAD_MISMATCH'
  | 'INVALID_QUERY'
  | 'ORDER_NOT_FOUND'
  | 'ORDER_NOT_CANCELLABLE'
  | 'ORDER_EXPIRED'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR'
  | 'SDK_TIMEOUT'
  | 'SDK_NETWORK_ERROR'
  | 'SDK_INVALID_RESPONSE'
  | 'SDK_VALIDATION_ERROR'
  | 'SDK_WEBHOOK_SIGNATURE_INVALID'
  | 'SDK_WEBHOOK_TIMESTAMP_INVALID'
  | 'SDK_WEBHOOK_PAYLOAD_INVALID'
  | string;

export interface TinPayErrorBody {
  code: TinPayErrorCode;
  message: string;
  details?: JsonObject;
}

export interface TinPayApiErrorPayload {
  error: TinPayErrorBody;
  fee_amount?: number;
  balance?: number;
}

export class TinPayError extends Error {
  readonly status: number;
  readonly code: TinPayErrorCode;
  readonly feeAmount?: number;
  readonly balance?: number;
  readonly details?: JsonObject;
  readonly headers: Record<string, string>;
  readonly rawBody?: string;

  constructor(
    message: string,
    options: {
      status: number;
      code: TinPayErrorCode;
      feeAmount?: number;
      balance?: number;
      details?: JsonObject;
      headers?: Record<string, string>;
      rawBody?: string;
    },
  ) {
    super(message);
    this.name = 'TinPayError';
    this.status = options.status;
    this.code = options.code;
    if (options.feeAmount !== undefined) this.feeAmount = options.feeAmount;
    if (options.balance !== undefined) this.balance = options.balance;
    if (options.details !== undefined) this.details = options.details;
    this.headers = options.headers ?? {};
    if (options.rawBody !== undefined) this.rawBody = options.rawBody;
  }

  static isTinPayError(error: unknown): error is TinPayError {
    return error instanceof TinPayError;
  }
}

export class TinPayTimeoutError extends TinPayError {
  constructor(message = 'Request timed out.') {
    super(message, { status: 408, code: 'SDK_TIMEOUT' });
    this.name = 'TinPayTimeoutError';
  }
}

export class TinPayNetworkError extends TinPayError {
  constructor(message = 'Network request failed.', cause?: unknown) {
    super(message, { status: 0, code: 'SDK_NETWORK_ERROR' });
    this.name = 'TinPayNetworkError';
    if (cause instanceof Error) {
      this.cause = cause;
    }
  }
}

export class TinPayWebhookError extends TinPayError {
  constructor(message: string, code: TinPayErrorCode) {
    super(message, { status: 400, code });
    this.name = 'TinPayWebhookError';
  }
}

export function parseApiError(
  status: number,
  payload: unknown,
  headers: Record<string, string>,
  rawBody: string,
): TinPayError {
  if (payload && typeof payload === 'object' && 'error' in payload) {
    const body = payload as TinPayApiErrorPayload;
    const error = body.error;
    if (error && typeof error.code === 'string' && typeof error.message === 'string') {
      const options: {
        status: number;
        code: TinPayErrorCode;
        feeAmount?: number;
        balance?: number;
        details?: JsonObject;
        headers: Record<string, string>;
        rawBody: string;
      } = {
        status,
        code: error.code,
        headers,
        rawBody,
      };
      if (typeof body.fee_amount === 'number') options.feeAmount = body.fee_amount;
      if (typeof body.balance === 'number') options.balance = body.balance;
      if (error.details) options.details = error.details;
      return new TinPayError(error.message, options);
    }
  }

  if (payload && typeof payload === 'object') {
    const generic = payload as Record<string, unknown>;
    const message =
      typeof generic.message === 'string'
        ? generic.message
        : typeof generic.error === 'string'
          ? generic.error
          : `HTTP ${status}`;

    return new TinPayError(message, {
      status,
      code: status === 429 ? 'RATE_LIMITED' : 'INTERNAL_ERROR',
      headers,
      rawBody,
    });
  }

  return new TinPayError(`HTTP ${status}`, {
    status,
    code: status === 429 ? 'RATE_LIMITED' : 'SDK_INVALID_RESPONSE',
    headers,
    rawBody,
  });
}

export function sanitizeForLogging(value: string, secret?: string): string {
  let sanitized = value;
  if (secret) {
    sanitized = sanitized.split(secret).join('[REDACTED]');
  }
  return sanitized.replace(/[0-9a-f]{48,64}/gi, '[REDACTED]');
}
