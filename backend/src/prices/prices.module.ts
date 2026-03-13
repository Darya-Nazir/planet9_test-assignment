import { Module } from '@nestjs/common';
import { PricesController } from './prices.controller';
import { PricesResolver } from './prices.resolver';

@Module({
  controllers: [PricesController],
  providers: [PricesResolver],
})
export class PricesModule {}
