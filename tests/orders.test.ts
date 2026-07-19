import { describe, expect, it } from 'vitest';
import { TinPay } from '../src/index.js';
import {
  sampleOrder,
  sampleWallet,
  startMockServer,
  TEST_API_KEY,
  TEST_API_SECRET,
} from './helpers/mock-server.js';

describe('orders resource', () => {
  it('creates an order with idempotency key', async () => {
    const server = await startMockServer({
      handler: (record) => {
        if (record.method === 'POST' && record.url === '/v1/orders') {
          expect(record.headers['idempotency-key']).toBe('idem-key-12345678');
          return { status: 201, body: sampleOrder };
        }
        return { status: 404, body: { error: { code: 'ORDER_NOT_FOUND', message: 'missing' } } };
      },
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
    });

    const order = await tinpay.orders.create(
      {
        amount: 100,
        wallet_code: 'bsc-main',
        description: 'Order #123',
        metadata: { user_id: 42 },
        expireMinutes: 30,
      },
      { idempotencyKey: 'idem-key-12345678' },
    );

    expect(order.id).toBe('order_123');
    expect(order.payment_url).toContain('/pay/order_123');
    await server.close();
  });

  it('lists, retrieves and cancels orders', async () => {
    const server = await startMockServer({
      handler: (record) => {
        if (record.url.startsWith('/v1/orders?')) {
          return {
            status: 200,
            body: { orders: [sampleOrder], total: 1, page: 1, limit: 20 },
          };
        }
        if (record.url === '/v1/orders/order_123/cancel' && record.method === 'POST') {
          return {
            status: 200,
            body: { ...sampleOrder, status: 'cancelled' },
          };
        }
        if (record.url === '/v1/orders/order_123') {
          return { status: 200, body: sampleOrder };
        }
        return { status: 404, body: { error: { code: 'ORDER_NOT_FOUND', message: 'missing' } } };
      },
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
    });

    const list = await tinpay.orders.list({ status: 'pending' });
    expect(list.total).toBe(1);

    const order = await tinpay.orders.retrieve('order_123');
    expect(order.status).toBe('pending');

    const cancelled = await tinpay.orders.cancel('order_123');
    expect(cancelled.status).toBe('cancelled');

    await server.close();
  });
});

describe('wallets resource', () => {
  it('lists wallets', async () => {
    const server = await startMockServer({
      handler: () => ({
        status: 200,
        body: { wallets: [sampleWallet] },
      }),
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
    });

    const response = await tinpay.wallets.list({ status: 'active', network: 'BSC' });
    expect(response.wallets[0]?.wallet_code).toBe('bsc-main');
    await server.close();
  });
});
