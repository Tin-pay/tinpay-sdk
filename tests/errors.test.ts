import { describe, expect, it } from 'vitest';
import { TinPay, TinPayError, TinPayNetworkError } from '../src/index.js';
import {
  sampleOrder,
  startMockServer,
  TEST_API_KEY,
  TEST_API_SECRET,
} from './helpers/mock-server.js';

describe('non-contract API responses', () => {
  it('maps Fastify-style 429 responses', async () => {
    const server = await startMockServer({
      handler: () => ({
        status: 429,
        body: {
          statusCode: 429,
          error: 'Too Many Requests',
          message: 'Rate limit exceeded',
        },
      }),
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
      maxRetries: 0,
    });

    await expect(tinpay.orders.retrieve('order_123')).rejects.toMatchObject({
      code: 'RATE_LIMITED',
      status: 429,
    });

    await server.close();
  });

  it('maps generic 500 responses', async () => {
    const server = await startMockServer({
      handler: () => ({
        status: 500,
        body: {
          statusCode: 500,
          error: 'Internal Server Error',
          message: 'Unexpected failure',
        },
      }),
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
      maxRetries: 0,
    });

    await expect(tinpay.orders.retrieve('order_123')).rejects.toMatchObject({
      code: 'INTERNAL_ERROR',
      status: 500,
    });

    await server.close();
  });

  it('handles malformed JSON success responses', async () => {
    const server = await startMockServer({
      handler: () => ({
        status: 200,
        rawBody: '{not-json',
      }),
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
    });

    await expect(tinpay.orders.retrieve('order_123')).rejects.toMatchObject({
      code: 'SDK_INVALID_RESPONSE',
    });

    await server.close();
  });
});

describe('retry behavior', () => {
  it('retries GET requests after a 500 response', async () => {
    let attempts = 0;
    const server = await startMockServer({
      handler: () => {
        attempts += 1;
        if (attempts === 1) {
          return { status: 500, body: { error: 'temporary' } };
        }
        return { status: 200, body: sampleOrder };
      },
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
      maxRetries: 2,
    });

    const order = await tinpay.orders.retrieve('order_123');
    expect(order.id).toBe('order_123');
    expect(attempts).toBe(2);

    await server.close();
  });

  it('does not retry order creation without idempotency key', async () => {
    let attempts = 0;
    const server = await startMockServer({
      handler: () => {
        attempts += 1;
        return { status: 500, body: { error: 'temporary' } };
      },
    });

    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: server.baseUrl,
      maxRetries: 2,
    });

    await expect(
      tinpay.orders.create({ amount: 100, wallet_code: 'bsc-main' }),
    ).rejects.toBeInstanceOf(TinPayError);

    expect(attempts).toBe(1);
    await server.close();
  });

  it('surfaces network failures from custom fetch', async () => {
    const tinpay = new TinPay({
      apiKey: TEST_API_KEY,
      apiSecret: TEST_API_SECRET,
      baseUrl: 'http://127.0.0.1:1/v1',
      timeout: 100,
      maxRetries: 0,
      fetch: async () => {
        throw new Error('connection refused');
      },
    });

    await expect(tinpay.orders.retrieve('order_123')).rejects.toBeInstanceOf(TinPayNetworkError);
  });
});
