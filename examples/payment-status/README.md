# Payment status example

Polls an existing order until it becomes `paid`, `expired`, or `cancelled`.

## Setup

```bash
cd examples/payment-status
cp .env.example .env
npm install
```

Set credentials and an existing `TINPAY_ORDER_ID`.

## Run

```bash
npm start
```

This is useful for backend reconciliation or demo dashboards.
