# Avantis SDK Examples

This folder contains example scripts demonstrating how to use the Avantis SDK.

## Setup

1. Install dependencies in the main package:

```bash
cd ..
npm install
npm run build
```

2. Install example dependencies:

```bash
npm install
```

3. Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

## Examples

### basic-trade.ts

Basic example showing how to:
- Configure the SDK
- Approve USDC
- Open a market trade
- Close a trade

```bash
npx ts-node basic-trade.ts
```

### gelato-gasless.ts

Demonstrates gasless transactions using Gelato relay. Users don't need ETH for gas.

```bash
npx ts-node gelato-gasless.ts
```

### limit-orders.ts

Shows how to work with limit orders:
- Open limit long/short orders
- Open stop-limit orders
- Cancel pending orders

```bash
npx ts-node limit-orders.ts
```

### manage-positions.ts

Position management examples:
- Update take profit
- Update stop loss
- Partial close positions

```bash
npx ts-node manage-positions.ts
```

## Configuration

All examples require configuration. Edit the constants at the top of each file:

```typescript
// Your private key (NEVER commit this!)
const PRIVATE_KEY: Hex = '0x...';

// RPC URL for Base mainnet
const RPC_URL = 'https://mainnet.base.org';

// For Gelato examples:
const GELATO_API_KEY = '...';
```

## Pair Indices

Common trading pairs on Avantis:

| Index | Pair     |
|-------|----------|
| 0     | BTC/USD  |
| 1     | ETH/USD  |
| ...   | See docs |

## Decimal Conventions

| Value          | Decimals | Example                         |
|----------------|----------|---------------------------------|
| USDC amounts   | 6        | `100n * 10n**6n` = 100 USDC     |
| Prices         | 10       | `50000n * 10n**10n` = $50,000   |
| Leverage       | 10       | `10n * 10n**10n` = 10x          |
| Slippage       | 10       | `10n**8n` = 1%                  |
| Execution fees | 18 (wei) | `100000000000000n` = 0.0001 ETH |

## Security

- **NEVER** commit your private key to version control
- Use environment variables for sensitive data
- Consider using a hardware wallet for production
