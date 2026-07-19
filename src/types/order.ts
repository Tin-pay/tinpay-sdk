import type { JsonObject, OrderStatus, SupportedNetwork } from './common.js';

export interface OrderDeposit {
  tx_id: string;
  amount: number;
  confirmed_at: string;
}

export interface Order {
  id: string;
  wallet_code: string | null;
  amount: number;
  unique_amount: number;
  pay_address: string | null;
  network: SupportedNetwork | string;
  status: OrderStatus;
  expire_at: string;
  expires_in: number;
  created_at: string;
  paid_at: string | null;
  description: string | null;
  metadata: JsonObject | null;
  deposit: OrderDeposit | null;
  instruction?: string;
  payment_url?: string;
}

export interface CreateOrderParams {
  amount: number;
  wallet_code: string;
  network?: SupportedNetwork | string;
  description?: string;
  metadata?: JsonObject;
  expireMinutes?: number;
}

export interface ListOrdersParams {
  status?: OrderStatus;
  wallet_code?: string;
  created_from?: string;
  created_to?: string;
  page?: number;
  limit?: number;
}

export interface OrderListResponse {
  orders: Order[];
  total: number;
  page: number;
  limit: number;
}
