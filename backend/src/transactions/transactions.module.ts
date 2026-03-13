import { Module } from '@nestjs/common';
import { TransactionsController } from './transactions.controller';
import { TransactionsResolver } from './transactions.resolver';

@Module({
  controllers: [TransactionsController],
  providers: [TransactionsResolver],
})
export class TransactionsModule {}
