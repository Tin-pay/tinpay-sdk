import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { createHmac } from 'node:crypto';
import type { AddressInfo } from 'node:net';

export const TEST_API_KEY = 'a'.repeat(48);
export const TEST_API_SECRET = 'b'.repeat(64);
export const TEST_WEBHOOK_SECRET = 'c'.repeat(32);

export interface MockRequestRecord {
  method: string;
  url: string;
  headers: Record<string, string | string[] | undefined>;
  body: string;
}

export interface MockServerOptions {
  handler?: (record: MockRequestRecord) => {
    status?: number;
    body?: unknown;
    rawBody?: string;
    headers?: Record<string, string>;
    delayMs?: number;
  };
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function verifySignature(
  record: MockRequestRecord,
  secret: string,
): boolean {
  const timestamp = String(record.headers['x-timestamp'] ?? '');
  const signature = String(record.headers['x-signature'] ?? '');
  const url = new URL(record.url, 'http://localhost');
  const pathWithQuery = `${url.pathname}${url.search}`;
  const payload = `${timestamp}\n${record.method}\n${pathWithQuery}\n${record.body || '{}'}`;
  const expected = createHmac('sha256', secret).update(payload).digest('hex');
  return signature === expected;
}

export async function startMockServer(options: MockServerOptions = {}): Promise<{
  baseUrl: string;
  requests: MockRequestRecord[];
  close: () => Promise<void>;
}> {
  const requests: MockRequestRecord[] = [];

  const server: Server = createServer(async (req, res) => {
    const body = await readBody(req);
    const record: MockRequestRecord = {
      method: req.method ?? 'GET',
      url: req.url ?? '/',
      headers: req.headers as Record<string, string | string[] | undefined>,
      body,
    };
    requests.push(record);

    const apiKey = String(record.headers['x-api-key'] ?? '');
    if (apiKey !== TEST_API_KEY) {
      respond(res, 401, {
        error: { code: 'INVALID_API_KEY', message: 'Invalid or inactive API key.' },
      });
      return;
    }

    if (!verifySignature(record, TEST_API_SECRET)) {
      respond(res, 401, {
        error: { code: 'INVALID_SIGNATURE', message: 'Invalid HMAC signature.' },
      });
      return;
    }

    const result = options.handler?.(record) ?? { status: 200, body: { ok: true } };
    if (result.delayMs) {
      await new Promise((resolve) => setTimeout(resolve, result.delayMs));
    }
    respond(res, result.status ?? 200, result.body, result.headers, result.rawBody);
  });

  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address() as AddressInfo;

  return {
    baseUrl: `http://127.0.0.1:${address.port}/v1`,
    requests,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}

function respond(
  res: ServerResponse,
  status: number,
  body?: unknown,
  headers: Record<string, string> = {},
  rawBody?: string,
): void {
  const payload =
    rawBody !== undefined ? rawBody : body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    ...headers,
  });
  res.end(payload);
}

export const sampleOrder = {
  id: 'order_123',
  wallet_code: 'bsc-main',
  amount: 100,
  unique_amount: 100.023,
  pay_address: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
  network: 'BSC',
  status: 'pending',
  expire_at: '2026-06-12T10:30:00.000Z',
  expires_in: 1800,
  created_at: '2026-06-12T10:00:00.000Z',
  paid_at: null,
  description: 'Order #123',
  metadata: { user_id: 42 },
  deposit: null,
  instruction: 'Send exactly 100.023 USDT via BSC within 30 minutes.',
  payment_url: 'https://tinpay.dev/pay/order_123',
};

export const sampleWallet = {
  wallet_code: 'bsc-main',
  network: 'BSC',
  label: 'Primary',
  pay_address: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
  status: 'active',
  created_at: '2026-06-12T09:00:00.000Z',
};
