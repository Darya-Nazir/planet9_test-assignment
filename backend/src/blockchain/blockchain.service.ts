import { Injectable, Logger } from '@nestjs/common';
import { JsonRpcProvider, Contract, formatUnits } from 'ethers';
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { CHAINS, TOKENS } from './chains.config';
import { ChainConfig, TokenBalance, TransactionData } from './types';
import Moralis from 'nest-moralis'

const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
];

@Injectable()
export class BlockchainService {
  private readonly logger = new Logger(BlockchainService.name);
  private evmProviders: Map<string, JsonRpcProvider> = new Map();
  private solanaConnection: Connection;
  private priceCache: Map<string, { price: number; ts: number }> = new Map();

  constructor() {
    for (const chain of CHAINS) {
      if (chain.type === 'evm') {
        this.evmProviders.set(chain.id, new JsonRpcProvider(chain.rpcUrl));
      }
    }
    const solanaChain = CHAINS.find((c) => c.type === 'solana')!;
    this.solanaConnection = new Connection(solanaChain.rpcUrl, 'confirmed');
    Moralis.start()
  }

  getChains(): ChainConfig[] {
    return CHAINS;
  }

  getChain(chainId: string): ChainConfig | undefined {
    return CHAINS.find((c) => c.id === chainId);
  }

  getTokens(chainId: string) {
    return TOKENS[chainId] ?? [];
  }

  async getNativeBalance(chainId: string, address: string): Promise<TokenBalance> {
    const chain = this.getChain(chainId);
    if (!chain) throw new Error(`Unknown chain: ${chainId}`);

    let balance: string;
    let rawBalance: string;
    if (chain.type === 'evm') {
      const provider = this.evmProviders.get(chainId)!;
      const raw = await provider.getBalance(address);
      rawBalance = raw.toString();
      balance = formatUnits(raw, chain.nativeCurrency.decimals);
    } else {
      const pubkey = new PublicKey(address);
      const lamports = await this.solanaConnection.getBalance(pubkey);
      rawBalance = lamports.toString();
      balance = (lamports / LAMPORTS_PER_SOL).toString();
    }

    return {
      symbol: chain.nativeCurrency.symbol,
      balance,
      rawBalance,
      decimals: chain.nativeCurrency.decimals,
      usdValue: 0,
      _coingeckoId: chain.coingeckoId,
    } as TokenBalance & { _coingeckoId: string };
  }

  async getTokenBalances(chainId: string, address: string): Promise<TokenBalance[]> {
    const chain = this.getChain(chainId);
    if (!chain) return [];

    const tokens = this.getTokens(chainId);
    let rawBalances: Array<TokenBalance & { _coingeckoId: string }>;

    if (chain.type === 'solana') {
      rawBalances = await this.getSolanaTokenBalancesRaw(address, tokens);
    } else {
      rawBalances = await this.getEvmTokenBalancesRaw(chainId, address, tokens);
    }

    return rawBalances;
  }

  async getPortfolioWithPrices(chainId: string, address: string) {
    const chain = this.getChain(chainId);
    if (!chain) throw new Error(`Unknown chain: ${chainId}`);

    const [nativeRaw, tokensRaw] = await Promise.all([
      this.getNativeBalance(chainId, address),
      this.getTokenBalances(chainId, address),
    ]);

    const allItems = [nativeRaw, ...tokensRaw] as Array<TokenBalance & { _coingeckoId?: string }>;
    const coingeckoIds = [...new Set(allItems.map((t) => t._coingeckoId).filter(Boolean) as string[])];

    const prices = await this.getPrices(coingeckoIds);

    const nativeBalance: TokenBalance = {
      symbol: nativeRaw.symbol,
      balance: nativeRaw.balance,
      rawBalance: nativeRaw.rawBalance,
      decimals: nativeRaw.decimals,
      usdValue: parseFloat(nativeRaw.balance) * (prices[(nativeRaw as any)._coingeckoId] ?? 0),
    };

    const tokens: TokenBalance[] = tokensRaw.map((t: any) => ({
      symbol: t.symbol,
      balance: t.balance,
      rawBalance: t.rawBalance,
      decimals: t.decimals,
      usdValue: parseFloat(t.balance) * (prices[t._coingeckoId] ?? 0),
      address: t.address,
    }));

    const totalUsdValue = nativeBalance.usdValue + tokens.reduce((sum, t) => sum + t.usdValue, 0);

    return { address, chain: chainId, nativeBalance, tokens, totalUsdValue };
  }

  private async getEvmTokenBalancesRaw(chainId: string, address: string, tokens: typeof TOKENS['ethereum']) {
    const provider = this.evmProviders.get(chainId)!;
    const results: Array<TokenBalance & { _coingeckoId: string }> = [];

    const balancePromises = tokens.map(async (token) => {
      try {
        const contract = new Contract(token.address, ERC20_ABI, provider);
        const raw = await contract.balanceOf(address);
        const balance = formatUnits(raw, token.decimals);
        if (parseFloat(balance) === 0) return null;
        return { token, balance, rawBalance: raw.toString() };
      } catch (e) {
        this.logger.warn(`Failed to get balance for ${token.symbol} on ${chainId}: ${e}`);
        return null;
      }
    });

    const settled = await Promise.all(balancePromises);

    for (const item of settled) {
      if (!item) continue;
      results.push({
        symbol: item.token.symbol,
        balance: item.balance,
        rawBalance: item.rawBalance,
        decimals: item.token.decimals,
        usdValue: 0,
        address: item.token.address,
        _coingeckoId: item.token.coingeckoId,
      });
    }

    return results;
  }

  private async getSolanaTokenBalancesRaw(address: string, tokens: typeof TOKENS['solana']) {
    const results: Array<TokenBalance & { _coingeckoId: string }> = [];
    try {
      const pubkey = new PublicKey(address);
      const tokenAccounts = await this.solanaConnection.getParsedTokenAccountsByOwner(pubkey, {
        programId: new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'),
      });

      const mintToToken = new Map(tokens.map((t) => [t.address, t]));

      for (const { account } of tokenAccounts.value) {
        const parsed = account.data.parsed?.info;
        if (!parsed) continue;
        const mint: string = parsed.mint;
        const token = mintToToken.get(mint);
        if (!token) continue;

        const balance = parsed.tokenAmount?.uiAmountString ?? '0';
        const rawBalance = parsed.tokenAmount?.amount ?? '0';
        if (parseFloat(balance) === 0) continue;

        results.push({
          symbol: token.symbol,
          balance,
          rawBalance,
          decimals: token.decimals,
          usdValue: 0,
          address: token.address,
          _coingeckoId: token.coingeckoId,
        });
      }
    } catch (e) {
      this.logger.warn(`Failed to get Solana token balances: ${e}`);
    }
    return results;
  }

  async getTransactions(chainId: string, address: string, limit = 10): Promise<TransactionData[]> {
    const chain = this.getChain(chainId);
    if (!chain) return [];

    if (chain.type === 'solana') {
      return this.getSolanaTransactions(address, limit);
    }

    return this.getEvmTransactions(chainId, address, limit);
  }

  private async getEvmTransactions(chainId: string, address: string, limit: number): Promise<TransactionData[]> {
    const provider = this.evmProviders.get(chainId)!;
    const chain = this.getChain(chainId)!;
    const results: TransactionData[] = [];
    const addr = address.toLowerCase();

    try {
      const currentBlock = await provider.getBlockNumber();
      const blocksToScan = 10;
      const startBlock = Math.max(0, currentBlock - blocksToScan + 1);

      const blockPromises: Promise<any>[] = [];
      for (let i = currentBlock; i >= startBlock; i--) {
        blockPromises.push(
          provider.getBlock(i, true).catch(() => null),
        );
      }

      const blocks = await Promise.all(blockPromises);

      for (const block of blocks) {
        if (!block?.prefetchedTransactions) continue;

        for (const tx of block.prefetchedTransactions) {
          if (results.length >= limit) break;

          const from = tx.from?.toLowerCase();
          const to = tx.to?.toLowerCase();

          if (from === addr || to === addr) {
            results.push({
              hash: tx.hash,
              from: tx.from,
              to: tx.to ?? '',
              value: formatUnits(tx.value, chain.nativeCurrency.decimals),
              symbol: chain.nativeCurrency.symbol,
              timestamp: block.timestamp,
              status: 'success',
            });
          }
        }
        if (results.length >= limit) break;
      }
    } catch (e) {
      this.logger.warn(`Failed to get EVM transactions: ${e}`);
    }

    return results;
  }

  private async getSolanaTransactions(address: string, limit: number): Promise<TransactionData[]> {
    const results: TransactionData[] = [];
    try {
      const pubkey = new PublicKey(address);
      const signatures = await this.solanaConnection.getSignaturesForAddress(pubkey, { limit });

      for (const sig of signatures) {
        try {
          const tx = await this.solanaConnection.getParsedTransaction(sig.signature, {
            maxSupportedTransactionVersion: 0,
          });
          if (!tx?.meta) continue;

          const preBalances = tx.meta.preBalances;
          const postBalances = tx.meta.postBalances;
          const keys = tx.transaction.message.accountKeys;

          const ownerIndex = keys.findIndex(
            (k) => k.pubkey.toBase58() === address,
          );
          const diff = ownerIndex >= 0
            ? (postBalances[ownerIndex] - preBalances[ownerIndex]) / LAMPORTS_PER_SOL
            : 0;

          results.push({
            hash: sig.signature,
            from: keys[0]?.pubkey.toBase58() ?? '',
            to: keys.length > 1 ? keys[1].pubkey.toBase58() : '',
            value: Math.abs(diff).toString(),
            symbol: 'SOL',
            timestamp: sig.blockTime ?? 0,
            status: sig.err ? 'failed' : 'success',
          });
        } catch {
          continue;
        }
      }
    } catch (e) {
      this.logger.warn(`Failed to get Solana transactions: ${e}`);
    }
    return results;
  }

  async getPrices(coingeckoIds: string[]): Promise<Record<string, number>> {
    const result: Record<string, number> = {};
    const toFetch: string[] = [];

    for (const id of coingeckoIds) {
      const cached = this.priceCache.get(id);
      if (cached && Date.now() - cached.ts < 300_000) {
        result[id] = cached.price;
      } else {
        toFetch.push(id);
      }
    }

    if (toFetch.length > 0) {
      try {
        const ids = toFetch.join(',');
        const resp = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`,
        );

        if (resp.status === 429) {
          this.logger.warn('CoinGecko rate limit hit, using cached/zero prices');
          for (const id of toFetch) {
            const stale = this.priceCache.get(id);
            result[id] = stale?.price ?? 0;
          }
          return result;
        }

        const data = await resp.json();

        for (const id of toFetch) {
          const price = data[id]?.usd ?? 0;
          this.priceCache.set(id, { price, ts: Date.now() });
          result[id] = price;
        }
      } catch (e) {
        this.logger.warn(`CoinGecko price fetch failed: ${e}`);
        for (const id of toFetch) {
          const stale = this.priceCache.get(id);
          result[id] = stale?.price ?? 0;
        }
      }
    }

    return result;
  }

  async getPrice(coingeckoId: string): Promise<number> {
    const prices = await this.getPrices([coingeckoId]);
    return prices[coingeckoId] ?? 0;
  }
}
