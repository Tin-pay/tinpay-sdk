# Basic payment example

Creates a USDT payment order with the TinPay public API.

## Setup

```bash
cd examples/basic-payment
cp .env.example .env
npm install
```

Fill in:

- `TINPAY_API_KEY`
- `TINPAY_API_SECRET`
- `TINPAY_WALLET_CODE`

## Run

```bash
npm start
```

## What it does

1. Creates a pending order through `POST /v1/orders`
2. Prints `payment_url`, `unique_amount`, and `expires_in`
3. Shows how to redirect your buyer to the hosted checkout page
