import { Controller, Get, Param, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam, ApiQuery } from '@nestjs/swagger';
import { BlockchainService } from '../blockchain/blockchain.service';

@ApiTags('transactions')
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly blockchain: BlockchainService) {}

  @Get(':address')
  @ApiOperation({ summary: 'Последние транзакции кошелька' })
  @ApiParam({ name: 'address', description: 'Адрес кошелька', example: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045' })
  @ApiQuery({ name: 'chain', description: 'ID сети', example: 'ethereum', enum: ['ethereum', 'polygon', 'bsc', 'solana'] })
  @ApiQuery({ name: 'limit', required: false, description: 'Кол-во транзакций', example: '10' })
  async getTransactions(
    @Param('address') address: string,
    @Query('chain') chain: string,
    @Query('limit') limit?: string,
  ) {
    if (!chain) {
      throw new BadRequestException('Query parameter "chain" is required');
    }
    if (!this.blockchain.getChain(chain)) {
      throw new BadRequestException(`Unknown chain: ${chain}`);
    }
    return this.blockchain.getTransactions(chain, address, limit ? parseInt(limit, 10) : 10);
  }
}
