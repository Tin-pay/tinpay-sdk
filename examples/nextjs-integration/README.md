# Next.js integration example

Shows how to create a TinPay order from a server route handler.

This example uses plain Node HTTP handlers so it can run without installing the full Next.js framework.

## Setup

```bash
cd examples/nextjs-integration
cp .env.example .env
npm install
npm run build:sdk
npm start
```

## Notes

- Keep `TINPAY_API_SECRET` on the server only.
- In a real Next.js App Router project, move the handler into `app/api/checkout/route.ts`.
- Never import the SDK from client components.
