import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';
import { BlockchainService } from '../blockchain/blockchain.service';

@ApiTags('chains')
@Controller('chains')
export class ChainsController {
  constructor(private readonly blockchain: BlockchainService) {}

  @Get()
  @ApiOperation({ summary: 'Список поддерживаемых блокчейн-сетей' })
  getChains() {
    return this.blockchain.getChains().map((c) => ({
      id: c.id,
      name: c.name,
      chainId: c.chainId ?? null,
      nativeCurrency: c.nativeCurrency,
      type: c.type,
    }));
  }

  @Get(':chainId/tokens')
  @ApiOperation({ summary: 'Список токенов в сети' })
  @ApiParam({ name: 'chainId', description: 'ID сети', examples: { ethereum: { value: 'ethereum' }, polygon: { value: 'polygon' }, bsc: { value: 'bsc' }, solana: { value: 'solana' } } })
  getTokens(@Param('chainId') chainId: string) {
    return this.blockchain.getTokens(chainId).map((t) => ({
      symbol: t.symbol,
      name: t.name,
      address: t.address,
      decimals: t.decimals,
    }));
  }
}
