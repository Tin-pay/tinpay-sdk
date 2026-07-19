import 'dotenv/config';
import express from 'express';
import { TinPay, TinPayWebhookError } from '@tinpay/sdk';

const app = express();
const tinpay = new TinPay({
  apiKey: '000000000000000000000000000000000000000000000000',
  apiSecret: '0000000000000000000000000000000000000000000000000000000000000000',
});

app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const secret = process.env.TINPAY_WEBHOOK_SECRET;
  if (!secret) {
    res.status(500).send('Missing TINPAY_WEBHOOK_SECRET');
    return;
  }

  try {
    const event = tinpay.webhooks.constructEvent(
      req.body,
      {
        signature: String(req.headers['x-webhook-signature'] ?? ''),
        timestamp: String(req.headers['x-webhook-timestamp'] ?? ''),
      },
      secret,
    );

    console.log('Verified event:', event.event, event.order_id, event.status);
    res.sendStatus(200);
  } catch (error) {
    if (error instanceof TinPayWebhookError) {
      console.error('Webhook verification failed:', error.code, error.message);
      res.status(400).send(error.message);
      return;
    }
    console.error(error);
    res.status(500).send('Internal error');
  }
});

const port = Number(process.env.PORT ?? 4242);
app.listen(port, () => {
  console.log(`Webhook server listening on http://localhost:${port}/webhook`);
});
