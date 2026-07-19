<p align="center">
  <a href="https://tinpay.dev">
    <img src="https://tinpay.dev/favicon.svg" alt="TinPay" width="48" height="48" />
  </a>
</p>

<h1 align="center">TinPay SDK for Node.js</h1>

<p align="center">
  Accept USDT and crypto payments with a typed Node.js client for the <a href="https://tinpay.dev">TinPay</a> merchant API.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@tinpay/sdk"><img src="https://img.shields.io/npm/v/@tinpay/sdk.svg" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/@tinpay/sdk"><img src="https://img.shields.io/npm/dm/@tinpay/sdk.svg" alt="npm downloads" /></a>
  <a href="https://github.com/TinPayOfficial/tinpay-sdk/actions/workflows/ci.yml"><img src="https://github.com/TinPayOfficial/tinpay-sdk/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License" /></a>
</p>

<p align="center">
  <a href="https://tinpay.dev/docs">Documentation</a> ·
  <a href="https://tinpay.dev/dashboard">Dashboard</a> ·
  <a href="https://github.com/TinPayOfficial/tinpay-sdk/issues">Issues</a>
</p>

---

## Overview

`@tinpay/sdk` wraps TinPay's public `/v1` API so you can:

- create payment orders and redirect buyers to a hosted checkout page
- poll or retrieve order status until payment lands on-chain
- verify signed `order.paid` webhooks on your server

HMAC request signing, retries, and TypeScript types are built in. Run this package **server-side only** — never ship your API secret to the browser.

**Requirements:** Node.js 20+

## Install

```bash
npm install @tinpay/sdk
```

Grab your API key, secret, and wallet code from the [TinPay dashboard](https://tinpay.dev/dashboard).

## Usage

### 1. Create a payment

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
  { idempotencyKey: `checkout-${Date.now()}` },
);

// Redirect the buyer
console.log(order.payment_url);

// Show the exact amount to send
console.log(`${order.unique_amount} USDT on ${order.network}`);
```

### 2. Check status

```ts
const order = await tinpay.orders.retrieve('order_id');

switch (order.status) {
  case 'paid':
    console.log('TX:', order.deposit?.tx_id);
    break;
  case 'pending':
    console.log('Waiting…', order.expires_in, 'seconds left');
    break;
  case 'expired':
  case 'cancelled':
    console.log('Closed');
    break;
}
```

List and cancel when you need to:

```ts
await tinpay.orders.list({ status: 'pending', page: 1, limit: 20 });
await tinpay.orders.cancel('order_id');
```

### 3. Handle webhooks

TinPay notifies your server when an order is paid. Verify the signature against the **raw request body**:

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

  if (event.event === 'order.paid') {
    fulfillOrder(event.order_id, event.deposit?.tx_id);
  }

  res.sendStatus(200);
});
```

> Re-serializing `req.body` with `JSON.stringify()` will break signature verification.

Working sample: [`examples/express-webhook`](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/express-webhook)

## API

| HTTP | SDK |
| --- | --- |
| `POST /v1/orders` | `tinpay.orders.create()` |
| `GET /v1/orders` | `tinpay.orders.list()` |
| `GET /v1/orders/:id` | `tinpay.orders.retrieve()` |
| `POST /v1/orders/:id/cancel` | `tinpay.orders.cancel()` |
| `GET /v1/wallets` | `tinpay.wallets.list()` |
| webhook verify | `tinpay.webhooks.constructEvent()` |

**Order statuses:** `pending` · `paid` · `expired` · `cancelled`

**Networks:** `BSC` · `TRC20` · `ETH` · `AVAX` · `OP` · `OPBNB` · `APT` · `BINANCE_PAY`

Full HTTP reference: [tinpay.dev/docs](https://tinpay.dev/docs)

## Configuration

```env
TINPAY_API_KEY=
TINPAY_API_SECRET=
TINPAY_BASE_URL=https://tinpay.dev/v1
TINPAY_WEBHOOK_SECRET=
```

Point to a local gateway during development:

```ts
const tinpay = new TinPay({
  apiKey: process.env.TINPAY_API_KEY!,
  apiSecret: process.env.TINPAY_API_SECRET!,
  baseUrl: 'http://localhost:3000/v1',
});
```

## Errors

```ts
import { TinPayError } from '@tinpay/sdk';

try {
  await tinpay.orders.create({ amount: 100, wallet_code: 'bsc-main' });
} catch (err) {
  if (err instanceof TinPayError) {
    console.error(err.code, err.status, err.message);
  }
}
```

| Code | When |
| --- | --- |
| `INVALID_SIGNATURE` | HMAC mismatch |
| `REQUEST_EXPIRED` | Clock skew beyond 30s |
| `INSUFFICIENT_BALANCE` | Merchant fee balance too low |
| `ORDER_NOT_FOUND` | Unknown order ID |
| `ORDER_NOT_CANCELLABLE` | Order is no longer pending |

## Examples

Clone the repo or open the folders bundled in the npm package:

```bash
git clone https://github.com/TinPayOfficial/tinpay-sdk.git
cd tinpay-sdk/examples/basic-payment
cp .env.example .env
npm install && npm start
```

| | |
| --- | --- |
| [basic-payment](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/basic-payment) | Create an order |
| [express-webhook](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/express-webhook) | Verify webhooks |
| [nextjs-integration](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/nextjs-integration) | Server route checkout |
| [typescript](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/typescript) | Typed flow |
| [payment-status](https://github.com/TinPayOfficial/tinpay-sdk/tree/main/examples/payment-status) | Poll until paid |

## Development

```bash
git clone https://github.com/TinPayOfficial/tinpay-sdk.git
cd tinpay-sdk
npm install
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## License

[MIT](LICENSE) © [TinPay](https://tinpay.dev)
