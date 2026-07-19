import 'dotenv/config';
import { TinPay } from '@tinpay/sdk';

const tinpay = new TinPay({
  apiKey: process.env.TINPAY_API_KEY ?? '',
  apiSecret: process.env.TINPAY_API_SECRET ?? '',
  baseUrl: process.env.TINPAY_BASE_URL,
});

const orderId = process.env.TINPAY_ORDER_ID;
if (!orderId) {
  throw new Error('Set TINPAY_ORDER_ID in .env');
}

const intervalMs = Number(process.env.POLL_INTERVAL_MS ?? 5000);
const terminal = new Set(['paid', 'expired', 'cancelled']);

async function poll() {
  const order = await tinpay.orders.retrieve(orderId);
  console.log(new Date().toISOString(), order.id, order.status, order.unique_amount);

  if (terminal.has(order.status)) {
    if (order.deposit) {
      console.log('Deposit tx:', order.deposit.tx_id);
    }
    return;
  }

  setTimeout(poll, intervalMs);
}

poll().catch(console.error);
