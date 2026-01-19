/**
 * Position Management Example
 *
 * This example demonstrates how to:
 * 1. Update take profit
 * 2. Update stop loss
 * 3. Partial close
 */

import {
  createConfig,
  updateTakeProfit,
  updateStopLoss,
  closeTrade,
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

  // Assume you have an open trade on BTC/USD (pair 0) at index 0
  const pairIndex = 0;
  const tradeIndex = 0; // TODO: Replace with your actual trade index

  // -------------------------------------------------------------------------
  // Update Take Profit
  // -------------------------------------------------------------------------

  console.log('Updating take profit...');

  const tpResult = await updateTakeProfit(
    config,
    pairIndex,
    tradeIndex,
    60000n * 10n ** 10n // New TP: $60,000
  );

  console.log(`Take profit updated: ${tpResult.hash}`);

  // -------------------------------------------------------------------------
  // Update Stop Loss
  // -------------------------------------------------------------------------

  console.log('Updating stop loss...');

  const slResult = await updateStopLoss(
    config,
    pairIndex,
    tradeIndex,
    49000n * 10n ** 10n // New SL: $49,000
  );

  console.log(`Stop loss updated: ${slResult.hash}`);

  // -------------------------------------------------------------------------
  // Partial Close (close 50% of position)
  // -------------------------------------------------------------------------

  console.log('Partial closing position...');

  // If your position is 100 USDC, close 50 USDC worth
  const partialCloseResult = await closeTrade(config, {
    pairIndex,
    index: tradeIndex,
    collateralToClose: 50n * 10n ** 6n, // Close 50 USDC worth
    executionFee: EXECUTION_FEE,
  });

  console.log(`Partial close executed: ${partialCloseResult.hash}`);

  // -------------------------------------------------------------------------
  // Full Close
  // -------------------------------------------------------------------------

  console.log('Closing remaining position...');

  const fullCloseResult = await closeTrade(config, {
    pairIndex,
    index: tradeIndex,
    collateralToClose: 50n * 10n ** 6n, // Close remaining 50 USDC
    executionFee: EXECUTION_FEE,
  });

  console.log(`Full close executed: ${fullCloseResult.hash}`);
}

main().catch(console.error);
