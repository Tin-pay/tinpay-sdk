import 'dotenv/config';
import { TinPay, type Order } from '@tinpay/sdk';

const tinpay = new TinPay({
  apiKey: process.env.TINPAY_API_KEY ?? '',
  apiSecret: process.env.TINPAY_API_SECRET ?? '',
  baseUrl: process.env.TINPAY_BASE_URL,
});

async function createCheckout(): Promise<Order> {
  const walletCode = process.env.TINPAY_WALLET_CODE;
  if (!walletCode) {
    throw new Error('Missing TINPAY_WALLET_CODE');
  }

  return tinpay.orders.create(
    {
      amount: 75,
      wallet_code: walletCode,
      description: 'Typed checkout',
      metadata: { example: 'typescript' },
    },
    { idempotencyKey: `typed-${Date.now()}` },
  );
}

async function main() {
  const created = await createCheckout();
  const retrieved = await tinpay.orders.retrieve(created.id);
  console.log(created.id, retrieved.status, retrieved.unique_amount);
}

main().catch(console.error);
