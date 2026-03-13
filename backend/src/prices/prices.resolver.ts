import { Resolver, Query, Args } from '@nestjs/graphql';
import { BlockchainService } from '../blockchain/blockchain.service';
import { CHAINS, TOKENS } from '../blockchain/chains.config';
import { Price } from '../graphql/models';

@Resolver()
export class PricesResolver {
  constructor(private readonly blockchain: BlockchainService) {}

  @Query(() => [Price])
  async prices(@Args('symbols', { type: () => [String] }) symbols: string[]): Promise<Price[]> {
    const symbolToCoingecko = this.buildSymbolMap();
    const coingeckoIds = symbols
      .map((s) => symbolToCoingecko[s.toUpperCase()])
      .filter(Boolean) as string[];

    const priceData = await this.blockchain.getPrices([...new Set(coingeckoIds)]);

    return symbols.map((symbol) => {
      const cgId = symbolToCoingecko[symbol.toUpperCase()];
      return {
        symbol: symbol.toUpperCase(),
        usd: cgId ? priceData[cgId] ?? 0 : 0,
      };
    });
  }

  private buildSymbolMap(): Record<string, string> {
    const map: Record<string, string> = {};
    for (const chain of CHAINS) {
      map[chain.nativeCurrency.symbol] = chain.coingeckoId;
    }
    for (const tokens of Object.values(TOKENS)) {
      for (const token of tokens) {
        map[token.symbol] = token.coingeckoId;
      }
    }
    return map;
  }
}
