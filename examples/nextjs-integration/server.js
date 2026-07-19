import 'dotenv/config';
import { createServer } from 'node:http';
import { TinPay } from '@tinpay/sdk';

const tinpay = new TinPay({
  apiKey: process.env.TINPAY_API_KEY ?? '',
  apiSecret: process.env.TINPAY_API_SECRET ?? '',
  baseUrl: process.env.TINPAY_BASE_URL,
});

createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/api/checkout') {
    try {
      const walletCode = process.env.TINPAY_WALLET_CODE;
      if (!walletCode) {
        throw new Error('Missing TINPAY_WALLET_CODE');
      }

      const order = await tinpay.orders.create(
        {
          amount: 50,
          wallet_code: walletCode,
          description: 'Next.js checkout example',
          metadata: { channel: 'nextjs' },
        },
        { idempotencyKey: `nextjs-${Date.now()}` },
      );

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ paymentUrl: order.payment_url, orderId: order.id }));
      return;
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }));
      return;
    }
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
}).listen(Number(process.env.PORT ?? 3001), () => {
  console.log('Demo server ready at http://localhost:3001/api/checkout');
});
