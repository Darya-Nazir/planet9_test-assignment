export interface ChainConfig {
  id: string;
  name: string;
  chainId?: number;
  type: 'evm' | 'solana';
  rpcUrl: string;
  nativeCurrency: {
    symbol: string;
    decimals: number;
  };
  coingeckoId: string;
}

export interface TokenConfig {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  coingeckoId: string;
}

export interface TokenBalance {
  symbol: string;
  balance: string;
  rawBalance: string;
  decimals: number;
  usdValue: number;
  address?: string;
}

export interface PortfolioData {
  address: string;
  chain: string;
  nativeBalance: TokenBalance;
  tokens: TokenBalance[];
  totalUsdValue: number;
}

export interface TransactionData {
  hash: string;
  from: string;
  to: string;
  value: string;
  symbol: string;
  timestamp: number;
  status: string;
}
