import type { TinPayClient } from '../client.js';
import { TinPayError } from '../errors.js';
import type { RequestOptions, SignedRequest } from '../types/common.js';
import type {
  CreateOrderParams,
  ListOrdersParams,
  Order,
  OrderListResponse,
} from '../types/order.js';

export class OrdersResource {
  constructor(private readonly client: TinPayClient) {}

  async create(params: CreateOrderParams, options: RequestOptions = {}): Promise<Order> {
    const body = {
      amount: params.amount,
      wallet_code: params.wallet_code,
      ...(params.network !== undefined ? { network: params.network } : {}),
      ...(params.description !== undefined ? { description: params.description } : {}),
      ...(params.metadata !== undefined ? { metadata: params.metadata } : {}),
      ...(params.expireMinutes !== undefined ? { expireMinutes: params.expireMinutes } : {}),
    };

    const signedRequest: SignedRequest = {
      method: 'POST',
      path: '/orders',
      body,
    };
    if (options.idempotencyKey) signedRequest.idempotencyKey = options.idempotencyKey;
    if (options.retry !== undefined) signedRequest.retry = options.retry;

    return this.client.request<Order>(signedRequest);
  }

  async list(params: ListOrdersParams = {}): Promise<OrderListResponse> {
    return this.client.request<OrderListResponse>({
      method: 'GET',
      path: '/orders',
      query: {
        status: params.status,
        wallet_code: params.wallet_code,
        created_from: params.created_from,
        created_to: params.created_to,
        page: params.page,
        limit: params.limit,
      },
    });
  }

  async retrieve(orderId: string): Promise<Order> {
    if (!orderId?.trim()) {
      throw new TinPayError('orderId is required.', {
        status: 400,
        code: 'SDK_VALIDATION_ERROR',
      });
    }

    return this.client.request<Order>({
      method: 'GET',
      path: `/orders/${encodeURIComponent(orderId.trim())}`,
    });
  }

  async cancel(orderId: string): Promise<Order> {
    if (!orderId?.trim()) {
      throw new TinPayError('orderId is required.', {
        status: 400,
        code: 'SDK_VALIDATION_ERROR',
      });
    }

    return this.client.request<Order>({
      method: 'POST',
      path: `/orders/${encodeURIComponent(orderId.trim())}/cancel`,
      body: {},
      retry: false,
    });
  }
}
