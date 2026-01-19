/**
 * Gelato Gasless Transaction Example
 *
 * This example demonstrates how to use Gelato for gasless transactions.
 * Users don't need ETH for gas - transactions are sponsored.
 */

import 'dotenv/config'; // Load .env file

import {
  createConfig,
  openMarketLong,
  TradeType,
} from '@avantis/sdk';
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { base } from 'viem/chains';
import type { Hex, PrivateKeyAccount, WalletClient } from 'viem';

// =============================================================================
// Configuration
// =============================================================================

// Your private key (NEVER commit this to version control!)
const PRIVATE_KEY: Hex = process.env.PRIVATE_KEY as Hex; // TODO: Add your private key

// Your Gelato API key (get from https://app.gelato.network/)
const GELATO_API_KEY = process.env.GELATO_API_KEY as string; // TODO: Add your Gelato API key

// RPC URL for Base mainnet
const RPC_URL = 'https://mainnet.base.org';

// Execution fee (still required for order execution on-chain)
const EXECUTION_FEE = 0n; // 0.0001 ETH

// =============================================================================
// Main Example
// =============================================================================

async function main() {
  // Create a viem account from private key
  console.log('PRIVATE_KEY', PRIVATE_KEY);
  const account = privateKeyToAccount(PRIVATE_KEY);

  // Create SDK configuration with Gelato
  console.log('account', account, PRIVATE_KEY, GELATO_API_KEY);
  const config = createConfig({
    rpcUrl: RPC_URL,
    gelato: {
      apiKey: GELATO_API_KEY,
      // @ts-ignore
      privateKeyAccount: account,
    },
  });

  console.log('SDK configured for gasless transactions via Gelato');

  // Open a long position - no gas needed from user's wallet!
  console.log('Opening gasless trade...');

  const result = await openMarketLong(config, {
    pairIndex: 1, // ETH/USD
    positionSizeUSDC: 50n * 10n ** 6n, // 50 USDC
    openPrice: 3000n * 10n ** 10n, // $3,000
    leverage: 5n * 10n ** 10n, // 5x
    tp: 3300n * 10n ** 10n, // TP at $3,300
    sl: 2850n * 10n ** 10n, // SL at $2,850
    slippage: 5n * 10n ** 7n, // 0.5% slippage
    executionFee: EXECUTION_FEE,
  });

  console.log(`Trade opened (gasless): ${result.hash}`);
  console.log(`Success: ${result.success}`);
}

main().catch(console.error);
