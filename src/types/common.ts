export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];
export type JsonObject = { [key: string]: JsonValue };

export type OrderStatus = 'pending' | 'paid' | 'expired' | 'cancelled';
export type WalletStatus = 'active' | 'inactive';

export type SupportedNetwork =
  | 'BSC'
  | 'AVAX'
  | 'ETH'
  | 'OP'
  | 'OPBNB'
  | 'APT'
  | 'BINANCE_PAY'
  | 'TRC20';

export interface PaginatedResponse<TItem> {
  total: number;
  page: number;
  limit: number;
  items: TItem[];
}

export interface TinPayClientOptions {
  /** 48-character lowercase hex API key from the TinPay dashboard. */
  apiKey: string;
  /** 64-character lowercase hex API secret. Never expose in browser code. */
  apiSecret: string;
  /** Base URL including `/v1`. Defaults to `https://tinpay.dev/v1`. */
  baseUrl?: string;
  /** Request timeout in milliseconds. Defaults to 30000. */
  timeout?: number;
  /** Maximum retry attempts for retryable failures. Defaults to 2. */
  maxRetries?: number;
  /** Custom fetch implementation for testing or custom runtimes. */
  fetch?: typeof fetch;
}

export interface RequestOptions {
  idempotencyKey?: string;
  retry?: boolean;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface SignedRequest {
  method: HttpMethod;
  path: string;
  body?: JsonObject;
  query?: Record<string, string | number | boolean | undefined>;
  idempotencyKey?: string;
  retry?: boolean;
}
