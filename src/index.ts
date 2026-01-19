/**
 * Avantis SDK - TypeScript SDK for the Avantis Trading Platform
 *
 * @packageDocumentation
 */

// Configuration
export { createConfig, getTraderAddress, getCurrentTimestamp, BASE_CHAIN_ID } from './config.js';

// Transaction utilities
export {
  executeTransaction,
  executeTransactionAndWait,
  encodeNonce,
  getTransactionMode,
} from './transaction.js';

// Trade functions
export {
  // Open trades
  openTrade,
  openMarketLong,
  openMarketShort,
  openLimitLong,
  openLimitShort,
  // Close trades
  closeTrade,
  cancelLimitOrder,
  updateTakeProfit,
  updateStopLoss,
  // USDC approval
  approveUSDC,
  getUSDCAllowance,
  getUSDCBalance,
  hasSufficientAllowance,
  approveUSDCIfNeeded,
  MAX_UINT256,
  DEFAULT_APPROVAL_AMOUNT,
} from './trade/index.js';

// Contracts
export {
  tradingAbi,
  tradingStorageAbi,
  usdcAbi,
  BASE_MAINNET_ADDRESSES,
  BASE_SEPOLIA_ADDRESSES,
  getAddressesByChainId,
} from './contracts/index.js';

// Types
export type {
  AvantisConfig,
  CreateConfigOptions,
  ContractAddresses,
  GasSettings,
  GelatoConfig,
  EOAConfig,
  TradeData,
  OpenTradeParams,
  CloseTradeParams,
  CancelLimitOrderParams,
  ApproveUSDCParams,
  TransactionRequest,
  TransactionResult,
  TransactionMode,
} from './types.js';

export { TradeType, TradeSide, AvantisError, AvantisErrorCode } from './types.js';
