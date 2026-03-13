import { Resolver, Query, Args } from '@nestjs/graphql';
import { BlockchainService } from '../blockchain/blockchain.service';
import { Chain, Token } from '../graphql/models';

@Resolver()
export class ChainsResolver {
  constructor(private readonly blockchain: BlockchainService) {}

  @Query(() => [Chain])
  chains(): Chain[] {
    return this.blockchain.getChains().map((c) => ({
      id: c.id,
      name: c.name,
      chainId: c.chainId,
      nativeCurrency: c.nativeCurrency,
      type: c.type,
    }));
  }

  @Query(() => [Token])
  tokens(@Args('chainId') chainId: string): Token[] {
    return this.blockchain.getTokens(chainId).map((t) => ({
      symbol: t.symbol,
      name: t.name,
      address: t.address,
      decimals: t.decimals,
    }));
  }
}
