import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { TinPay, TinPayWebhookError } from '../src/index.js';
import { TEST_WEBHOOK_SECRET } from './helpers/mock-server.js';

const webhookPayload = {
  event: 'order.paid',
  order_id: 'order_123',
  amount: 100,
  unique_amount: 100.023,
  network: 'BSC',
  status: 'paid',
  description: 'Order #123',
  metadata: { user_id: 42 },
  paid_at: '2026-06-12T10:12:00.000Z',
  created_at: '2026-06-12T10:00:00.000Z',
  deposit: {
    tx_id: '0xabc',
    amount: 100.023,
    network: 'BSC',
    confirmed_at: '2026-06-12T10:12:00.000Z',
  },
};

function signWebhook(rawBody: string, timestamp: string, secret: string): string {
  const digest = createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
  return `sha256=${digest}`;
}

describe('webhook verification', () => {
  const tinpay = new TinPay({
    apiKey: 'a'.repeat(48),
    apiSecret: 'b'.repeat(64),
  });

  it('verifies valid signatures using raw body', () => {
    const rawBody = JSON.stringify(webhookPayload);
    const timestamp = '1710000000000';
    const signature = signWebhook(rawBody, timestamp, TEST_WEBHOOK_SECRET);

    expect(
      tinpay.webhooks.verifySignature(rawBody, signature, TEST_WEBHOOK_SECRET, timestamp),
    ).toBe(true);
  });

  it('accepts Buffer raw bodies', () => {
    const rawBody = JSON.stringify(webhookPayload);
    const timestamp = '1710000000000';
    const signature = signWebhook(rawBody, timestamp, TEST_WEBHOOK_SECRET);

    const event = tinpay.webhooks.constructEvent(
      Buffer.from(rawBody, 'utf8'),
      { signature, timestamp },
      TEST_WEBHOOK_SECRET,
    );

    expect(event.event).toBe('order.paid');
    expect(event.order_id).toBe('order_123');
  });

  it('rejects invalid signatures', () => {
    const rawBody = JSON.stringify(webhookPayload);
    const timestamp = '1710000000000';

    expect(() =>
      tinpay.webhooks.constructEvent(
        rawBody,
        { signature: 'sha256=deadbeef', timestamp },
        TEST_WEBHOOK_SECRET,
      ),
    ).toThrow(TinPayWebhookError);
  });

  it('rejects tampered bodies after signing', () => {
    const rawBody = JSON.stringify(webhookPayload);
    const timestamp = '1710000000000';
    const signature = signWebhook(rawBody, timestamp, TEST_WEBHOOK_SECRET);
    const tampered = rawBody.replace('"paid"', '"pending"');

    expect(
      tinpay.webhooks.verifySignature(tampered, signature, TEST_WEBHOOK_SECRET, timestamp),
    ).toBe(false);
  });
});
