import { Controller, Get, Param, Query, BadRequestException, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { BlockchainService } from '../blockchain/blockchain.service';

@ApiTags('portfolio')
@Controller('portfolio')
export class PortfolioController {
  constructor(private readonly blockchain: BlockchainService) {}

  @Get(':address')
  @ApiOperation({ summary: 'Баланс кошелька (нативный токен + ERC-20/SPL)' })
  @ApiParam({ name: 'address', description: 'Адрес кошелька', example: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045' })
  @ApiQuery({ name: 'chain', description: 'ID сети', example: 'ethereum', enum: ['ethereum', 'polygon', 'bsc', 'solana'] })
  async getPortfolio(
    @Param('address') address: string,
    @Query('chain') chain: string,
  ) {
    if (!chain) {
      throw new BadRequestException('Query parameter "chain" is required');
    }
    if (!this.blockchain.getChain(chain)) {
      throw new BadRequestException(`Unknown chain: ${chain}`);
    }

    try {
      return await this.blockchain.getPortfolioWithPrices(chain, address);
    } catch (e) {
      throw new HttpException(
        `Failed to fetch portfolio: ${(e as Error).message}`,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }
}
