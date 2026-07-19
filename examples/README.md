# TinPay SDK examples

Runnable examples bundled with `@tinpay/sdk`.

After installing the SDK:

```bash
npm install @tinpay/sdk
cd node_modules/@tinpay/sdk/examples/basic-payment
cp .env.example .env
npm install
npm start
```

## Available examples

| Example | Description |
| --- | --- |
| [basic-payment](./basic-payment) | Create a payment order and print checkout details |
| [express-webhook](./express-webhook) | Verify `order.paid` webhooks with raw body middleware |
| [nextjs-integration](./nextjs-integration) | Server-side checkout route pattern for Next.js apps |
| [typescript](./typescript) | Typed create + retrieve flow |
| [payment-status](./payment-status) | Poll an order until terminal status |

Each folder contains its own `README.md` and `.env.example`.

Do not commit real API keys or webhook secrets.
