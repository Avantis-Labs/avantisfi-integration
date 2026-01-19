import type {
  AvantisConfig,
  CloseTradeParams,
  CancelLimitOrderParams,
  TransactionResult,
} from '../types.js';
import { AvantisError, AvantisErrorCode } from '../types.js';
import { executeTransaction } from '../transaction.js';
import { tradingAbi } from '../contracts/abis/trading.js';

/**
 * Close an open market trade
 *
 * @param config - SDK configuration
 * @param params - Close trade parameters
 * @returns Transaction result
 *
 * @example
 * ```typescript
 * import { createConfig, closeTrade } from '@avantis/sdk';
 *
 * const config = createConfig({
 *   rpcUrl: 'https://mainnet.base.org',
 *   eoa: { privateKey: '0x...' },
 * });
 *
 * // Close a trade (full close)
 * const result = await closeTrade(config, {
 *   pairIndex: 0,
 *   index: 1,
 *   collateralToClose: 100n * 10n**6n, // Full position
 *   executionFee: 100000000000000n,
 * });
 * ```
 */
export async function closeTrade(
  config: AvantisConfig,
  params: CloseTradeParams
): Promise<TransactionResult> {
  // Validate params
  if (params.pairIndex < 0) {
    throw new AvantisError(
      AvantisErrorCode.INVALID_PARAMS,
      'Pair index must be non-negative'
    );
  }

  if (params.index < 0) {
    throw new AvantisError(
      AvantisErrorCode.INVALID_PARAMS,
      'Trade index must be non-negative'
    );
  }

  if (params.collateralToClose <= 0n) {
    throw new AvantisError(
      AvantisErrorCode.INVALID_PARAMS,
      'Collateral to close must be greater than 0'
    );
  }

  const args = [
    BigInt(params.pairIndex),
    BigInt(params.index),
    params.collateralToClose,
  ];

  return executeTransaction(config, {
    address: config.contracts.trading,
    abi: tradingAbi,
    functionName: 'closeTradeMarket',
    args,
    value: params.executionFee,
  });
}

/**
 * Cancel an open limit order
 *
 * @param config - SDK configuration
 * @param params - Cancel order parameters
 * @returns Transaction result
 *
 * @example
 * ```typescript
 * import { createConfig, cancelLimitOrder } from '@avantis/sdk';
 *
 * const config = createConfig({
 *   rpcUrl: 'https://mainnet.base.org',
 *   eoa: { privateKey: '0x...' },
 * });
 *
 * // Cancel a limit order
 * const result = await cancelLimitOrder(config, {
 *   pairIndex: 0,
 *   index: 2,
 * });
 * ```
 */
export async function cancelLimitOrder(
  config: AvantisConfig,
  params: CancelLimitOrderParams
): Promise<TransactionResult> {
  // Validate params
  if (params.pairIndex < 0) {
    throw new AvantisError(
      AvantisErrorCode.INVALID_PARAMS,
      'Pair index must be non-negative'
    );
  }

  if (params.index < 0) {
    throw new AvantisError(
      AvantisErrorCode.INVALID_PARAMS,
      'Order index must be non-negative'
    );
  }

  const args = [BigInt(params.pairIndex), BigInt(params.index)];

  return executeTransaction(config, {
    address: config.contracts.trading,
    abi: tradingAbi,
    functionName: 'cancelOpenLimitOrder',
    args,
  });
}

/**
 * Update take profit for an open trade
 *
 * @param config - SDK configuration
 * @param pairIndex - Pair index
 * @param index - Trade index
 * @param newTp - New take profit price (10 decimals)
 * @returns Transaction result
 */
export async function updateTakeProfit(
  config: AvantisConfig,
  pairIndex: number,
  index: number,
  newTp: bigint
): Promise<TransactionResult> {
  return executeTransaction(config, {
    address: config.contracts.trading,
    abi: tradingAbi,
    functionName: 'updateTp',
    args: [BigInt(pairIndex), BigInt(index), newTp],
  });
}

/**
 * Update stop loss for an open trade
 *
 * @param config - SDK configuration
 * @param pairIndex - Pair index
 * @param index - Trade index
 * @param newSl - New stop loss price (10 decimals)
 * @returns Transaction result
 */
export async function updateStopLoss(
  config: AvantisConfig,
  pairIndex: number,
  index: number,
  newSl: bigint
): Promise<TransactionResult> {
  return executeTransaction(config, {
    address: config.contracts.trading,
    abi: tradingAbi,
    functionName: 'updateSl',
    args: [BigInt(pairIndex), BigInt(index), newSl],
  });
}
