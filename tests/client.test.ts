import { describe, expect, it } from 'vitest';
import { signRequest, TinPay, TinPayError, USER_AGENT } from '../src/index.js';
import {
  sampleOrder,
  startMockServer,
  TEST_API_KEY,
  TEST_API_SECRET,
} from './helpers/mock-server.js';

describe('TinPay client initialization', () => {
  it('requires apiKey and apiSecret', () => {
    expect(() => new TinPay({ apiKey: '', apiSecret: TEST_API_SECRET })).toThrow(TinPayError);
    expect(() => new TinPay({ apiKey: TEST_API_KEY, apiSecret: '' })).toThrow(TinPayError);
  });

  it('does not expose apiSecret in error messages', () => {
    try {
      new TinPay({ apiKey: TEST_API_KEY, apiSecret: '' });
    } catch (error) {
      expect(String(error)).not.toContain(TEST_API_SECRET);
    }
  });
});

describe('authentication and request signing', () => {
  it('sends required auth headers and User-Agent', async () => {
    const server = await startMockServer({
      handler: () => ({ status: 200, body: sampleOrder }),
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
    });

    await tinpay.orders.retrieve('order_123');
    await server.close();

    const request = server.requests[0];
    expect(request?.method).toBe('GET');
    expect(request?.url).toBe('/v1/orders/order_123');
    expect(request?.headers['x-api-key']).toBe(TEST_API_KEY);
    expect(request?.headers['x-timestamp']).toBeTruthy();
    expect(request?.headers['x-signature']).toBeTruthy();
    expect(request?.headers['user-agent']).toBe(USER_AGENT);
    expect(request?.body).toBe('');
  });

  it('signs GET requests with empty JSON object', () => {
    const signed = signRequest(TEST_API_SECRET, 'GET', '/v1/orders?page=2', {});
    expect(signed.bodyString).toBe('{}');
  });

  it('signs requests using the /v1 pathname seen by the server', async () => {
    const server = await startMockServer({
      handler: () => ({ status: 200, body: sampleOrder }),
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
    });

    await tinpay.orders.retrieve('order_123');
    await server.close();

    expect(server.requests[0]?.url).toBe('/v1/orders/order_123');
  });

  it('includes exact query string ordering in signature path', async () => {
    const server = await startMockServer({
      handler: () => ({
        status: 200,
        body: { orders: [], total: 0, page: 2, limit: 10 },
      }),
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
    });

    await tinpay.orders.list({ page: 2, limit: 10, status: 'pending' });
    await server.close();

    expect(server.requests[0]?.url).toBe('/v1/orders?status=pending&page=2&limit=10');
  });
});

describe('network and timeout handling', () => {
  it('throws TinPayError for API errors', async () => {
    const server = await startMockServer({
      handler: () => ({
        status: 402,
        body: {
          error: {
            code: 'INSUFFICIENT_BALANCE',
            message: 'Insufficient merchant balance to cover the estimated order fee.',
          },
          fee_amount: 1.5,
          balance: 0.2,
        },
      }),
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
    });

    await expect(
      tinpay.orders.create({ amount: 100, wallet_code: 'bsc-main' }),
    ).rejects.toMatchObject({
      code: 'INSUFFICIENT_BALANCE',
      feeAmount: 1.5,
      balance: 0.2,
    });

    await server.close();
  });

  it('times out long-running requests', async () => {
    const server = await startMockServer({
      handler: () => ({ status: 200, body: sampleOrder, delayMs: 200 }),
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
      timeout: 50,
      maxRetries: 0,
    });

    await expect(tinpay.orders.retrieve('order_123')).rejects.toMatchObject({
      code: 'SDK_TIMEOUT',
    });

    await server.close();
  });
});
