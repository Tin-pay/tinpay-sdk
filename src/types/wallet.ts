import type { SupportedNetwork, WalletStatus } from './common.js';

export interface Wallet {
  wallet_code: string;
  network: SupportedNetwork | string;
  label: string | null;
  pay_address: string | null;
  status: WalletStatus;
  created_at: string;
}

export interface ListWalletsParams {
  status?: WalletStatus;
  network?: SupportedNetwork | string;
}

export interface WalletListResponse {
  wallets: Wallet[];
}
