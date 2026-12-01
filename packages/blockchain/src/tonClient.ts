import crypto from 'node:crypto';
import { Address } from '@ton/core';
import { TonClient, type TupleItem } from '@ton/ton';

export interface TonClientConfig {
  /** toncenter-compatible JSON-RPC endpoint, e.g. https://toncenter.com/api/v2/jsonRPC */
  rpcUrl: string;
  network: 'mainnet';
  /** Optional toncenter API key (raises the rate limit from 1 rps). */
  apiKey?: string;
}

/** Normalize an account last-tx hash from base64 (TON API) to hex when possible. */
export function normalizeTxHash(hash: string): string {
  try {
    return Buffer.from(hash, 'base64').toString('hex');
  } catch {
    return hash;
  }
}

export class TonClientProvider {
  private readonly client: TonClient;

  constructor(config: TonClientConfig) {
    if (config.network !== 'mainnet') {
      throw new Error('Only mainnet network is supported');
    }
    if (!config.rpcUrl || config.rpcUrl.trim().length === 0) {
      throw new Error('TON RPC URL is required for mainnet');
    }
    this.client = new TonClient({
      endpoint: config.rpcUrl.trim(),
      apiKey: config.apiKey?.trim() || undefined,
      timeout: 20000,
    });
  }

  /** Run a get-method on the latest state and return its result stack. */
  async runGetMethod(address: Address, method: string, args: TupleItem[] = []): Promise<TupleItem[]> {
    const res = await this.withRetry(() => this.client.runMethod(address, method, args));
    const items: TupleItem[] = [];
    while (res.stack.remaining > 0) {
      items.push(res.stack.pop());
    }
    return items;
  }

  /** Hash of the account last transaction as returned by the API (base64), or null. */
  async getLastTxHash(address: Address): Promise<string | null> {
    const state = await this.withRetry(() => this.client.getContractState(address));
    return state.lastTransaction?.hash ?? null;
  }

  /** Retry on HTTP 429: toncenter allows 1 request per second without an API key. */
  private async withRetry<T>(fn: () => Promise<T>, attempts = 4): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await fn();
      } catch (err) {
        const status = (err as { response?: { status?: number } }).response?.status;
        if (status !== 429 || attempt >= attempts) throw err;
        await new Promise((r) => setTimeout(r, 1100 * attempt));
      }
    }
  }

  static sha256(data: Buffer): Buffer {
    return crypto.createHash('sha256').update(data).digest();
  }

  static dnsCategoryHash(name: string): bigint {
    const hash = this.sha256(Buffer.from(name, 'utf-8'));
    return BigInt('0x' + hash.toString('hex'));
  }
}
