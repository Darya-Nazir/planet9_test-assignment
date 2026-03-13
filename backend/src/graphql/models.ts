import { ObjectType, Field, Float, Int } from '@nestjs/graphql';

@ObjectType()
export class Currency {
  @Field() symbol!: string;
  @Field(() => Int) decimals!: number;
}

@ObjectType()
export class Chain {
  @Field() id!: string;
  @Field() name!: string;
  @Field(() => Int, { nullable: true }) chainId?: number;
  @Field(() => Currency) nativeCurrency!: Currency;
  @Field() type!: string;
}

@ObjectType()
export class Token {
  @Field() symbol!: string;
  @Field() name!: string;
  @Field() address!: string;
  @Field(() => Int) decimals!: number;
}

@ObjectType()
export class TokenBalanceModel {
  @Field() symbol!: string;
  @Field() balance!: string;
  @Field() rawBalance!: string;
  @Field(() => Int) decimals!: number;
  @Field(() => Float) usdValue!: number;
  @Field({ nullable: true }) address?: string;
}

@ObjectType()
export class Portfolio {
  @Field() address!: string;
  @Field() chain!: string;
  @Field(() => TokenBalanceModel) nativeBalance!: TokenBalanceModel;
  @Field(() => [TokenBalanceModel]) tokens!: TokenBalanceModel[];
  @Field(() => Float) totalUsdValue!: number;
}

@ObjectType()
export class Price {
  @Field() symbol!: string;
  @Field(() => Float) usd!: number;
}

@ObjectType()
export class Transaction {
  @Field() hash!: string;
  @Field() from!: string;
  @Field() to!: string;
  @Field() value!: string;
  @Field() symbol!: string;
  @Field(() => Int) timestamp!: number;
  @Field() status!: string;
}
