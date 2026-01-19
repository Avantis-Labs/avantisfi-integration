import type { Address } from 'viem';
import type {
  AvantisConfig,
  OpenTradeParams,
  TransactionResult,
  TradeData,
} from '../types.js';
import { AvantisError, AvantisErrorCode, TradeType } from '../types.js';
import { executeTransaction } from '../transaction.js';
import { getTraderAddress, getCurrentTimestamp } from '../config.js';
import { tradingAbi } from '../contracts/abis/trading.js';

/**
 * Open a new trade on the Avantis platform
 *
 * @param config - SDK configuration
 * @param params - Trade parameters
 * @returns Transaction result
 *
 * @example
 * ```typescript
 * import { createConfig, openTrade, TradeType } from '@avantis/sdk';
 *
 * const config = createConfig({
 *   rpcUrl: 'https://mainnet.base.org',
 *   eoa: { privateKey: '0x...' },
 * });
 *
 * // Open a 10x long market order on BTC/USD
 * const result = await openTrade(config, {
 *   pairIndex: 0,
 *   positionSizeUSDC: 100n * 10n**6n, // 100 USDC
 *   openPrice: 50000n * 10n**10n, // $50,000
 *   buy: true, // Long
 *   leverage: 10n * 10n**10n, // 10x
 *   tp: 55000n * 10n**10n, // Take profit at $55,000
 *   sl: 48000n * 10n**10n, // Stop loss at $48,000
 *   tradeType: TradeType.MARKET,
 *   slippage: 10n**8n, // 1% slippage
 *   executionFee: 100000000000000n, // 0.0001 ETH
 * });
 * ```
 */
export async function openTrade(
  config: AvantisConfig,
  params: OpenTradeParams
): Promise<TransactionResult> {
  // Validate params
  if (params.positionSizeUSDC <= 0n) {
    throw new AvantisError(
      AvantisErrorCode.INVALID_PARAMS,
      'Position size must be greater than 0'
    );
  }

  if (params.leverage <= 0n) {
    throw new AvantisError(
      AvantisErrorCode.INVALID_PARAMS,
      'Leverage must be greater than 0'
    );
  }

  // Get trader address
  const trader = await getTraderAddress(config);

  // Build trade data struct
  const tradeData: TradeData = {
    trader: trader as Address,
    pairIndex: BigInt(params.pairIndex),
    index: 0n, // Will be set by contract
    initialPosToken: 0n, // Will be calculated by contract
    positionSizeUSDC: params.positionSizeUSDC,
    openPrice: params.openPrice,
    buy: params.buy,
    leverage: params.leverage,
    tp: params.tp,
    sl: params.sl,
    timestamp: getCurrentTimestamp(),
    liqPrice: params.liqPrice ?? 0n,
  };

  // Convert trade type to contract input type
  let inputType: number;
  switch (params.tradeType) {
    case TradeType.MARKET:
      inputType = 0;
      break;
    case TradeType.STOP_LIMIT:
      inputType = 1;
      break;
    case TradeType.LIMIT:
      inputType = 2;
      break;
    case TradeType.MARKET_PNL:
      inputType = 3;
      break;
    default:
      inputType = 0;
  }

  // Execute transaction
  return executeTransaction(config, {
    address: config.contracts.trading,
    abi: tradingAbi,
    functionName: 'openTrade',
    args: [tradeData, inputType, params.slippage],
    value: params.executionFee,
  });
}

/**
 * Open a market long trade (convenience function)
 */
export async function openMarketLong(
  config: AvantisConfig,
  params: Omit<OpenTradeParams, 'buy' | 'tradeType'>
): Promise<TransactionResult> {
  return openTrade(config, {
    ...params,
    buy: true,
    tradeType: TradeType.MARKET,
  });
}

/**
 * Open a market short trade (convenience function)
 */
export async function openMarketShort(
  config: AvantisConfig,
  params: Omit<OpenTradeParams, 'buy' | 'tradeType'>
): Promise<TransactionResult> {
  return openTrade(config, {
    ...params,
    buy: false,
    tradeType: TradeType.MARKET,
  });
}

/**
 * Open a limit long order (convenience function)
 */
export async function openLimitLong(
  config: AvantisConfig,
  params: Omit<OpenTradeParams, 'buy' | 'tradeType'>
): Promise<TransactionResult> {
  return openTrade(config, {
    ...params,
    buy: true,
    tradeType: TradeType.LIMIT,
  });
}

/**
 * Open a limit short order (convenience function)
 */
export async function openLimitShort(
  config: AvantisConfig,
  params: Omit<OpenTradeParams, 'buy' | 'tradeType'>
): Promise<TransactionResult> {
  return openTrade(config, {
    ...params,
    buy: false,
    tradeType: TradeType.LIMIT,
  });
}
