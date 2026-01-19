/**
 * Basic Trade Example
 *
 * This example demonstrates how to:
 * 1. Create a configuration
 * 2. Approve USDC spending
 * 3. Open a market trade
 * 4. Close a trade
 */

import {
  createConfig,
  openTrade,
  closeTrade,
  approveUSDC,
  approveUSDCIfNeeded,
  getUSDCBalance,
  TradeType,
  MAX_UINT256,
} from '@avantis/sdk';
import type { Hex } from 'viem';

// =============================================================================
// Configuration
// =============================================================================

// Your private key (NEVER commit this to version control!)
const PRIVATE_KEY: Hex = '0x'; // TODO: Add your private key

// RPC URL for Base mainnet
const RPC_URL = 'https://mainnet.base.org'; // Or your preferred RPC

// Execution fee for market orders (in wei)
// This is paid to keepers who execute the order
const EXECUTION_FEE = 100000000000000n; // 0.0001 ETH

// =============================================================================
// Main Example
// =============================================================================

async function main() {
  // Create SDK configuration
  const config = createConfig({
    rpcUrl: RPC_URL,
    eoa: {
      privateKey: PRIVATE_KEY,
      // Optional: customize gas settings
      // gasSettings: {
      //   maxFeePerGas: 1000000000n,
      //   maxPriorityFeePerGas: 100000000n,
      // },
    },
    // Optional: builder code for tracking
    // builderCode: '0x...',
  });

  console.log('SDK configured for Base mainnet');

  // Check USDC balance
  const balance = await getUSDCBalance(config);
  console.log(`USDC Balance: ${Number(balance) / 1e6} USDC`);

  // Approve USDC if needed (only approves if current allowance is insufficient)
  const approvalResult = await approveUSDCIfNeeded(
    config,
    100n * 10n ** 6n, // Required: 100 USDC
    MAX_UINT256 // Approve unlimited
  );

  if (approvalResult) {
    console.log(`USDC approved: ${approvalResult.hash}`);
  } else {
    console.log('USDC already approved');
  }

  // Open a 10x long market order on BTC/USD (pair index 0)
  console.log('Opening trade...');

  const openResult = await openTrade(config, {
    pairIndex: 0, // BTC/USD
    positionSizeUSDC: 100n * 10n ** 6n, // 100 USDC collateral
    openPrice: 50000n * 10n ** 10n, // $50,000 (current market price)
    buy: true, // Long position
    leverage: 10n * 10n ** 10n, // 10x leverage
    tp: 55000n * 10n ** 10n, // Take profit at $55,000
    sl: 48000n * 10n ** 10n, // Stop loss at $48,000
    tradeType: TradeType.MARKET,
    slippage: 10n ** 8n, // 1% slippage tolerance
    executionFee: EXECUTION_FEE,
  });

  console.log(`Trade opened: ${openResult.hash}`);
  console.log(`Success: ${openResult.success}`);

  // Wait a bit for the trade to be indexed
  // In production, you'd query the contract or use websockets
  await new Promise((resolve) => setTimeout(resolve, 5000));

  // Close the trade (assuming index 0)
  console.log('Closing trade...');

  const closeResult = await closeTrade(config, {
    pairIndex: 0,
    index: 0, // Trade index (you'd get this from querying open positions)
    collateralToClose: 100n * 10n ** 6n, // Close full position
    executionFee: EXECUTION_FEE,
  });

  console.log(`Trade closed: ${closeResult.hash}`);
  console.log(`Success: ${closeResult.success}`);
}

// Run the example
main().catch(console.error);
