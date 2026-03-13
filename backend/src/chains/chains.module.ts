import { Module } from '@nestjs/common';
import { ChainsController } from './chains.controller';
import { ChainsResolver } from './chains.resolver';

@Module({
  controllers: [ChainsController],
  providers: [ChainsResolver],
})
export class ChainsModule {}
