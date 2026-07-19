import type { JsonObject, OrderStatus, SupportedNetwork } from './common.js';

export type WebhookEventType = 'order.paid';

export interface WebhookDeposit {
  tx_id: string;
  amount: number;
  network: SupportedNetwork | string;
  confirmed_at: string;
}

export interface WebhookEvent {
  event: WebhookEventType;
  order_id: string;
  amount: number;
  unique_amount: number;
  network: SupportedNetwork | string;
  status: OrderStatus;
  description: string | null;
  metadata: JsonObject | null;
  paid_at: string;
  created_at: string;
  deposit: WebhookDeposit | null;
}

export interface WebhookHeaders {
  signature: string;
  timestamp: string;
}

export type RawBody = string | Buffer | Uint8Array;
