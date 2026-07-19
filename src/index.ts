import { TinPayClient } from './client.js';
import { OrdersResource } from './resources/orders.js';
import { WalletsResource } from './resources/wallets.js';
import { WebhooksResource } from './resources/webhooks.js';
import type { TinPayClientOptions } from './types/common.js';

export class TinPay {
  readonly orders: OrdersResource;
  readonly wallets: WalletsResource;
  readonly webhooks: WebhooksResource;

  constructor(options: TinPayClientOptions) {
    const client = new TinPayClient(options);
    this.orders = new OrdersResource(client);
    this.wallets = new WalletsResource(client);
    this.webhooks = new WebhooksResource();
  }
}

export { TinPayClient, DEFAULT_BASE_URL, SDK_VERSION, USER_AGENT } from './client.js';
export { signRequest } from './client.js';
export {
  TinPayError,
  TinPayTimeoutError,
  TinPayNetworkError,
  TinPayWebhookError,
  parseApiError,
  sanitizeForLogging,
} from './errors.js';
export type {
  TinPayClientOptions,
  RequestOptions,
  JsonObject,
  JsonValue,
  OrderStatus,
  WalletStatus,
  SupportedNetwork,
} from './types/common.js';
export type {
  Order,
  OrderDeposit,
  CreateOrderParams,
  ListOrdersParams,
  OrderListResponse,
} from './types/order.js';
export type {
  Wallet,
  ListWalletsParams,
  WalletListResponse,
} from './types/wallet.js';
export type {
  WebhookEvent,
  WebhookDeposit,
  WebhookHeaders,
  WebhookEventType,
  RawBody,
} from './types/webhook.js';
