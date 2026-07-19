import type { TinPayClient } from '../client.js';
import type { ListWalletsParams, WalletListResponse } from '../types/wallet.js';

export class WalletsResource {
  constructor(private readonly client: TinPayClient) {}

  async list(params: ListWalletsParams = {}): Promise<WalletListResponse> {
    return this.client.request<WalletListResponse>({
      method: 'GET',
      path: '/wallets',
      query: {
        status: params.status,
        network: params.network,
      },
    });
  }
}
