import { describe, expectTypeOf, it } from 'vitest';
import type {
  CreateOrderParams,
  Order,
  OrderListResponse,
  TinPay,
  Wallet,
  WalletListResponse,
  WebhookEvent,
} from '../src/index.js';

describe('public types', () => {
  it('models order create params and responses', () => {
    const params: CreateOrderParams = {
      amount: 100,
      wallet_code: 'bsc-main',
      network: 'BSC',
      description: 'Order #123',
      metadata: { user_id: 42 },
      expireMinutes: 30,
    };

    expectTypeOf(params.amount).toBeNumber();
    expectTypeOf<Order['status']>().toEqualTypeOf<'pending' | 'paid' | 'expired' | 'cancelled'>();
    expectTypeOf<OrderListResponse['orders']>().toEqualTypeOf<Order[]>();
    expectTypeOf<WalletListResponse['wallets']>().toEqualTypeOf<Wallet[]>();
    expectTypeOf<WebhookEvent['event']>().toEqualTypeOf<'order.paid'>();
  });

  it('exposes typed resource methods on TinPay', () => {
    expectTypeOf<TinPay>().toHaveProperty('orders');
    expectTypeOf<TinPay>().toHaveProperty('wallets');
    expectTypeOf<TinPay>().toHaveProperty('webhooks');
  });
});
