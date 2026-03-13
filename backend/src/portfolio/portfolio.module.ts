import { Module } from '@nestjs/common';
import { PortfolioController } from './portfolio.controller';
import { PortfolioResolver } from './portfolio.resolver';

@Module({
  controllers: [PortfolioController],
  providers: [PortfolioResolver],
})
export class PortfolioModule {}
