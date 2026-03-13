import { Resolver, Query, Args } from '@nestjs/graphql';
import { BlockchainService } from '../blockchain/blockchain.service';
import { Portfolio } from '../graphql/models';

@Resolver()
export class PortfolioResolver {
  constructor(private readonly blockchain: BlockchainService) {}

  @Query(() => Portfolio)
  async portfolio(
    @Args('address') address: string,
    @Args('chainId') chainId: string,
  ): Promise<Portfolio> {
    return this.blockchain.getPortfolioWithPrices(chainId, address);
  }
}
