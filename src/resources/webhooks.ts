import { createHmac, timingSafeEqual } from 'node:crypto';
import { TinPayWebhookError } from '../errors.js';
import type { RawBody, WebhookEvent, WebhookHeaders } from '../types/webhook.js';

const SIGNATURE_PREFIX = 'sha256=';

function rawBodyToString(rawBody: RawBody): string {
  if (typeof rawBody === 'string') return rawBody;
  if (Buffer.isBuffer(rawBody)) return rawBody.toString('utf8');
  return Buffer.from(rawBody).toString('utf8');
}

function normalizeSignature(signature: string): string {
  const trimmed = signature.trim();
  return trimmed.startsWith(SIGNATURE_PREFIX)
    ? trimmed.slice(SIGNATURE_PREFIX.length)
    : trimmed;
}

function computeWebhookSignature(secret: string, timestamp: string, rawBody: string): string {
  return createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex');
}

function timingSafeCompareHex(expectedHex: string, receivedHex: string): boolean {
  try {
    const expected = Buffer.from(expectedHex, 'hex');
    const received = Buffer.from(receivedHex, 'hex');
    if (expected.length !== received.length) {
      return false;
    }
    return timingSafeEqual(expected, received);
  } catch {
    return false;
  }
}

export class WebhooksResource {
  verifySignature(rawBody: RawBody, signature: string, secret: string, timestamp: string): boolean {
    if (!secret?.trim()) {
      throw new TinPayWebhookError('webhookSecret is required.', 'SDK_VALIDATION_ERROR');
    }
    if (!timestamp?.trim()) {
      throw new TinPayWebhookError('Webhook timestamp is required.', 'SDK_WEBHOOK_TIMESTAMP_INVALID');
    }
    if (!signature?.trim()) {
      throw new TinPayWebhookError('Webhook signature is required.', 'SDK_WEBHOOK_SIGNATURE_INVALID');
    }

    const body = rawBodyToString(rawBody);
    const expected = computeWebhookSignature(secret.trim(), timestamp.trim(), body);
    const received = normalizeSignature(signature);
    return timingSafeCompareHex(expected, received);
  }

  constructEvent(rawBody: RawBody, headers: WebhookHeaders, secret: string): WebhookEvent {
    const valid = this.verifySignature(rawBody, headers.signature, secret, headers.timestamp);
    if (!valid) {
      throw new TinPayWebhookError('Invalid webhook signature.', 'SDK_WEBHOOK_SIGNATURE_INVALID');
    }

    const body = rawBodyToString(rawBody);
    let payload: unknown;
    try {
      payload = JSON.parse(body);
    } catch {
      throw new TinPayWebhookError('Invalid webhook JSON payload.', 'SDK_WEBHOOK_PAYLOAD_INVALID');
    }

    if (!payload || typeof payload !== 'object') {
      throw new TinPayWebhookError('Invalid webhook payload.', 'SDK_WEBHOOK_PAYLOAD_INVALID');
    }

    return payload as WebhookEvent;
  }
}

export { computeWebhookSignature, rawBodyToString };
