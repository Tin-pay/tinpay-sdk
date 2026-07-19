# Express webhook example

Receives TinPay `order.paid` webhooks and verifies the HMAC signature using the raw request body.

## Setup

```bash
cd examples/express-webhook
cp .env.example .env
npm install
```

Set:

- `TINPAY_WEBHOOK_SECRET`
- optional `PORT`

## Run

```bash
npm start
```

Expose the server with a public HTTPS URL and configure it in the TinPay dashboard webhook settings.

## Important

Use raw body middleware before JSON parsing:

```js
app.post('/webhook', express.raw({ type: 'application/json' }), handler);
```

Do not verify signatures against `JSON.stringify(req.body)`.
