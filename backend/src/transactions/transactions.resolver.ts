import { Resolver, Query, Args, Int } from '@nestjs/graphql';
import { BlockchainService } from '../blockchain/blockchain.service';
import { Transaction } from '../graphql/models';

@Resolver()
export class TransactionsResolver {
  constructor(private readonly blockchain: BlockchainService) {}

  @Query(() => [Transaction])
  async transactions(
    @Args('address') address: string,
    @Args('chainId') chainId: string,
    @Args('limit', { type: () => Int, nullable: true, defaultValue: 10 }) limit: number,
  ): Promise<Transaction[]> {
    return this.blockchain.getTransactions(chainId, address, limit);
  }
}
