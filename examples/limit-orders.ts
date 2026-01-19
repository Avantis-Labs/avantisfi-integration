/**
 * Limit Orders Example
 *
 * This example demonstrates how to:
 * 1. Open limit orders (buy below market, sell above market)
 * 2. Cancel pending limit orders
 */

import {
  createConfig,
  openTrade,
  openLimitLong,
  openLimitShort,
  cancelLimitOrder,
  TradeType,
} from '@avantis/sdk';
import type { Hex } from 'viem';

// =============================================================================
// Configuration
// =============================================================================

const PRIVATE_KEY: Hex = '0x'; // TODO: Add your private key
const RPC_URL = 'https://mainnet.base.org';
const EXECUTION_FEE = 100000000000000n;

// =============================================================================
// Main Example
// =============================================================================

async function main() {
  const config = createConfig({
    rpcUrl: RPC_URL,
    eoa: { privateKey: PRIVATE_KEY },
  });

  // -------------------------------------------------------------------------
  // Example 1: Open a limit long order
  // Buy BTC if price drops to $45,000
  // -------------------------------------------------------------------------

  console.log('Opening limit long order...');

  const limitLongResult = await openLimitLong(config, {
    pairIndex: 0, // BTC/USD
    positionSizeUSDC: 100n * 10n ** 6n, // 100 USDC
    openPrice: 45000n * 10n ** 10n, // Limit price: $45,000
    leverage: 10n * 10n ** 10n, // 10x
    tp: 50000n * 10n ** 10n, // TP at $50,000
    sl: 43000n * 10n ** 10n, // SL at $43,000
    slippage: 10n ** 8n, // 1%
    executionFee: EXECUTION_FEE,
  });

  console.log(`Limit long order placed: ${limitLongResult.hash}`);

  // -------------------------------------------------------------------------
  // Example 2: Open a limit short order
  // Short BTC if price rises to $55,000
  // -------------------------------------------------------------------------

  console.log('Opening limit short order...');

  const limitShortResult = await openLimitShort(config, {
    pairIndex: 0, // BTC/USD
    positionSizeUSDC: 100n * 10n ** 6n,
    openPrice: 55000n * 10n ** 10n, // Limit price: $55,000
    leverage: 5n * 10n ** 10n, // 5x
    tp: 50000n * 10n ** 10n, // TP at $50,000
    sl: 57000n * 10n ** 10n, // SL at $57,000
    slippage: 10n ** 8n,
    executionFee: EXECUTION_FEE,
  });

  console.log(`Limit short order placed: ${limitShortResult.hash}`);

  // -------------------------------------------------------------------------
  // Example 3: Open a stop-limit order
  // -------------------------------------------------------------------------

  console.log('Opening stop-limit order...');

  const stopLimitResult = await openTrade(config, {
    pairIndex: 0,
    positionSizeUSDC: 100n * 10n ** 6n,
    openPrice: 52000n * 10n ** 10n, // Stop price: $52,000
    buy: true, // Long when price breaks above stop
    leverage: 10n * 10n ** 10n,
    tp: 58000n * 10n ** 10n,
    sl: 50000n * 10n ** 10n,
    tradeType: TradeType.STOP_LIMIT,
    slippage: 10n ** 8n,
    executionFee: EXECUTION_FEE,
  });

  console.log(`Stop-limit order placed: ${stopLimitResult.hash}`);

  // -------------------------------------------------------------------------
  // Example 4: Cancel a limit order
  // -------------------------------------------------------------------------

  console.log('Canceling limit order...');

  // You would get the order index from querying your open limit orders
  const orderIndex = 0; // TODO: Replace with actual order index

  const cancelResult = await cancelLimitOrder(config, {
    pairIndex: 0,
    index: orderIndex,
  });

  console.log(`Limit order canceled: ${cancelResult.hash}`);
}

main().catch(console.error);
