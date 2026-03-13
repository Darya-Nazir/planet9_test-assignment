import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { BlockchainService } from '../blockchain/blockchain.service';
import { CHAINS, TOKENS } from '../blockchain/chains.config';

@ApiTags('prices')
@Controller('prices')
export class PricesController {
  constructor(private readonly blockchain: BlockchainService) {}

  @Get()
  @ApiOperation({ summary: 'Цены токенов в USD (кеш 60 сек)' })
  @ApiQuery({ name: 'symbols', required: false, description: 'Символы через запятую', example: 'ETH,SOL,USDT,BNB' })
  async getPrices(@Query('symbols') symbols?: string) {
    const symbolToCoingecko = this.buildSymbolMap();
    const requested = symbols
      ? symbols.split(',').map((s) => s.trim().toUpperCase())
      : Object.keys(symbolToCoingecko);

    const coingeckoIds = requested
      .map((s) => symbolToCoingecko[s])
      .filter(Boolean) as string[];

    const prices = await this.blockchain.getPrices([...new Set(coingeckoIds)]);

    const result: Record<string, number> = {};
    for (const symbol of requested) {
      const cgId = symbolToCoingecko[symbol];
      if (cgId) {
        result[symbol] = prices[cgId] ?? 0;
      }
    }

    return result;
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
