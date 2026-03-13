# Backend — Multi-Chain Portfolio API

## Стек

- **Runtime**: Node.js 20+
- **Framework**: NestJS
- **GraphQL**: Apollo Server + @nestjs/graphql (для React-позиции)
- **Язык**: TypeScript
- **Пакетный менеджер**: yarn

## Поддерживаемые сети

| Сеть       | RPC (бесплатные)                              |
|------------|-----------------------------------------------|
| Ethereum   | `https://ethereum-rpc.publicnode.com`          |
| Polygon    | `https://polygon-bor-rpc.publicnode.com`       |
| BSC        | `https://bsc-rpc.publicnode.com`               |
| Solana     | `https://api.mainnet-beta.solana.com`          |

## REST API

### `GET /api/chains`

Список поддерживаемых сетей.

```json
[
  {
    "id": "ethereum",
    "name": "Ethereum",
    "chainId": 1,
    "nativeCurrency": { "symbol": "ETH", "decimals": 18 },
    "type": "evm"
  },
  {
    "id": "solana",
    "name": "Solana",
    "nativeCurrency": { "symbol": "SOL", "decimals": 9 },
    "type": "solana"
  }
]
```

### `GET /api/chains/:chainId/tokens`

Список популярных токенов в сети. Возвращает захардкоженный список (топ-10 по каждой сети) с адресами контрактов.

```json
[
  {
    "symbol": "USDT",
    "name": "Tether USD",
    "address": "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    "decimals": 6,
    "logo": "https://assets.coingecko.com/coins/images/325/small/Tether.png"
  }
]
```

### `GET /api/portfolio/:address?chain=ethereum`

Баланс нативного токена и ERC-20/SPL токенов для указанного адреса кошелька.

- Для EVM: `eth_getBalance` + `eth_call` (balanceOf) по списку токенов
- Для Solana: `getBalance` + `getTokenAccountsByOwner`

```json
{
  "address": "0x...",
  "chain": "ethereum",
  "nativeBalance": {
    "symbol": "ETH",
    "balance": "1.2345",
    "rawBalance": "1234500000000000000",
    "decimals": 18,
    "usdValue": 4320.50
  },
  "tokens": [
    {
      "symbol": "USDT",
      "balance": "1000.00",
      "rawBalance": "1000000000",
      "decimals": 6,
      "usdValue": 1000.00,
      "address": "0x..."
    }
  ],
  "totalUsdValue": 5320.50
}
```

### `GET /api/prices?symbols=ETH,SOL,USDT`

Цены токенов в USD. Источник — CoinGecko free API (`/api/v3/simple/price`), кеширование 60 сек.

```json
{
  "ETH": 3500.42,
  "SOL": 178.30,
  "USDT": 1.00
}
```

### `GET /api/transactions/:address?chain=ethereum&limit=10`

Последние транзакции кошелька (нативные переводы). Для EVM через бесплатные API (Blockscout), для Solana — `getSignaturesForAddress` + `getTransaction`.

```json
[
  {
    "hash": "0x...",
    "from": "0x...",
    "to": "0x...",
    "value": "0.5",
    "symbol": "ETH",
    "timestamp": 1710000000,
    "status": "success"
  }
]
```

## GraphQL API — `/graphql`

Эндпоинт для React-позиции. Те же данные, но через GraphQL.

```graphql
type Query {
  chains: [Chain!]!
  tokens(chainId: String!): [Token!]!
  portfolio(address: String!, chainId: String!): Portfolio!
  prices(symbols: [String!]!): [Price!]!
  transactions(address: String!, chainId: String!, limit: Int): [Transaction!]!
}

type Chain {
  id: String!
  name: String!
  chainId: Int
  nativeCurrency: Currency!
  type: String!
}

type Currency {
  symbol: String!
  decimals: Int!
}

type Token {
  symbol: String!
  name: String!
  address: String!
  decimals: Int!
  logo: String
}

type Portfolio {
  address: String!
  chain: String!
  nativeBalance: TokenBalance!
  tokens: [TokenBalance!]!
  totalUsdValue: Float!
}

type TokenBalance {
  symbol: String!
  balance: String!
  rawBalance: String!
  decimals: Int!
  usdValue: Float!
  address: String
}

type Price {
  symbol: String!
  usd: Float!
}

type Transaction {
  hash: String!
  from: String!
  to: String!
  value: String!
  symbol: String!
  timestamp: Int!
  status: String!
}
```

## Запуск

```bash
cd backend
yarn install
yarn dev        # http://localhost:3000
```

## Переменные окружения (опционально)

```
PORT=3000
```

Все RPC и API ключи не требуются — используются только бесплатные публичные ноды.

## CORS

Разрешены все origins (`*`) для удобства локальной разработки.
