import 'dotenv/config';
import { TinPay, TinPayError } from '@tinpay/sdk';

const tinpay = new TinPay({
  apiKey: process.env.TINPAY_API_KEY ?? '',
  apiSecret: process.env.TINPAY_API_SECRET ?? '',
  baseUrl: process.env.TINPAY_BASE_URL,
});

async function main() {
  const walletCode = process.env.TINPAY_WALLET_CODE;
  if (!walletCode) {
    throw new Error('Set TINPAY_WALLET_CODE in .env');
  }

  const order = await tinpay.orders.create(
    {
      amount: 25,
      wallet_code: walletCode,
      description: 'Basic payment example',
      metadata: { example: 'basic-payment' },
      expireMinutes: 30,
    },
    { idempotencyKey: `basic-${Date.now()}` },
  );

  console.log('Order created');
  console.log('ID:', order.id);
  console.log('Status:', order.status);
  console.log('Unique amount:', order.unique_amount, order.network);
  console.log('Payment URL:', order.payment_url);
  console.log('Expires in:', order.expires_in, 'seconds');
}

main().catch((error) => {
  if (error instanceof TinPayError) {
    console.error(`[${error.code}] ${error.message}`);
    return;
  }
  console.error(error);
  process.exitCode = 1;
});
