# @tinpay/sdk

[![npm version](https://img.shields.io/npm/v/@tinpay/sdk.svg)](https://www.npmjs.com/package/@tinpay/sdk)
[![npm downloads](https://img.shields.io/npm/dm/@tinpay/sdk.svg)](https://www.npmjs.com/package/@tinpay/sdk)
[![GitHub stars](https://img.shields.io/github/stars/TinPayOfficial/tinpay-sdk.svg)](https://github.com/TinPayOfficial/tinpay-sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/TinPayOfficial/tinpay-sdk/actions/workflows/ci.yml/badge.svg)](https://github.com/TinPayOfficial/tinpay-sdk/actions/workflows/ci.yml)

Node.js and TypeScript client for the [TinPay](https://tinpay.dev) merchant API.

Create USDT payment orders, list wallets, and verify `order.paid` webhooks without hand-rolling HMAC signing.

- [Documentation](https://tinpay.dev/docs)
- [Dashboard](https://tinpay.dev/dashboard)
- [Source](https://github.com/TinPayOfficial/tinpay-sdk)

Requires Node.js 20+. Use this package on the server only — keep your API secret out of browser code.

## Install

```bash
npm install @tinpay/sdk
```

## Quick start

```ts
import { TinPay } from '@tinpay/sdk';

const tinpay = new TinPay({
  apiKey: process.env.TINPAY_API_KEY!,
  apiSecret: process.env.TINPAY_API_SECRET!,
});

const order = await tinpay.orders.create(
  {
    amount: 100,
    wallet_code: 'bsc-main',
    description: 'Order #123',
    metadata: { user_id: 42 },
    expireMinutes: 30,
  },
  { idempotencyKey: `order-123-${Date.now()}` },
);

// Send the buyer here:
console.log(order.payment_url);

// They must send exactly this amount:
console.log(order.unique_amount, order.network);
```

Get your API key, secret, and wallet code from the TinPay dashboard.

## Orders

```ts
// Create
const created = await tinpay.orders.create({
  amount: 50,
  wallet_code: 'bsc-main',
  description: 'Premium plan',
});

// Retrieve
const order = await tinpay.orders.retrieve(created.id);
if (order.status === 'paid') {
  console.log(order.deposit?.tx_id);
}

// List
const page = await tinpay.orders.list({ status: 'pending', page: 1, limit: 20 });

// Cancel a pending order
await tinpay.orders.cancel(created.id);
```

Statuses: `pending`, `paid`, `expired`, `cancelled`.

## Wallets

```ts
const { wallets } = await tinpay.wallets.list({
  status: 'active',
  network: 'BSC',
});
```

## Webhooks

When an order is paid, TinPay POSTs an `order.paid` event to your HTTPS webhook URL.

Verify the signature against the **raw request body**:

```js
import express from 'express';
import { TinPay } from '@tinpay/sdk';

const app = express();
const tinpay = new TinPay({
  apiKey: process.env.TINPAY_API_KEY,
  apiSecret: process.env.TINPAY_API_SECRET,
});

app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const event = tinpay.webhooks.constructEvent(
    req.body,
    {
      signature: String(req.headers['x-webhook-signature'] ?? ''),
      timestamp: String(req.headers['x-webhook-timestamp'] ?? ''),
    },
    process.env.TINPAY_WEBHOOK_SECRET,
  );

  console.log(event.order_id, event.status, event.deposit?.tx_id);
  res.sendStatus(200);
});
```

`JSON.stringify(req.body)` will not match the signature TinPay sent.

Full example: [`examples/express-webhook`](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/express-webhook)

## Errors

```ts
import { TinPay, TinPayError } from '@tinpay/sdk';

try {
  await tinpay.orders.create({ amount: 100, wallet_code: 'bsc-main' });
} catch (error) {
  if (error instanceof TinPayError) {
    console.error(error.code, error.status, error.message);
  }
}
```

Common codes: `INVALID_SIGNATURE`, `REQUEST_EXPIRED`, `INSUFFICIENT_BALANCE`, `ORDER_NOT_FOUND`, `ORDER_NOT_CANCELLABLE`.

## Configuration

```env
TINPAY_API_KEY=
TINPAY_API_SECRET=
TINPAY_BASE_URL=https://tinpay.dev/v1
TINPAY_WEBHOOK_SECRET=
```

Custom base URL:

```ts
const tinpay = new TinPay({
  apiKey: process.env.TINPAY_API_KEY!,
  apiSecret: process.env.TINPAY_API_SECRET!,
  baseUrl: 'http://localhost:3000/v1',
});
```

## Examples

| Example | Link |
| --- | --- |
| Create a payment | [basic-payment](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/basic-payment) |
| Webhook handler | [express-webhook](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/express-webhook) |
| Next.js checkout route | [nextjs-integration](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/nextjs-integration) |
| TypeScript flow | [typescript](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/typescript) |
| Poll order status | [payment-status](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/payment-status) |

Examples are also included in the npm package under `examples/`.

## API coverage

| Method | SDK |
| --- | --- |
| `POST /v1/orders` | `tinpay.orders.create()` |
| `GET /v1/orders` | `tinpay.orders.list()` |
| `GET /v1/orders/:id` | `tinpay.orders.retrieve()` |
| `POST /v1/orders/:id/cancel` | `tinpay.orders.cancel()` |
| `GET /v1/wallets` | `tinpay.wallets.list()` |
| webhook verify | `tinpay.webhooks.constructEvent()` |

Supported networks: `BSC`, `TRC20`, `ETH`, `AVAX`, `OP`, `OPBNB`, `APT`, `BINANCE_PAY`.

Request signing, retries, and TypeScript types are handled by the client. For the raw HTTP contract, see the [TinPay API docs](https://tinpay.dev/docs).

## Contributing

Bug reports and pull requests are welcome on [GitHub Issues](https://github.com/TinPayOfficial/tinpay-sdk/issues).

See [CONTRIBUTING.md](CONTRIBUTING.md) for local development setup.

## License

MIT
