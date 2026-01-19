import type { Abi, Address, Hash, Hex, PublicClient, WalletClient } from 'viem';

// ============================================================================
// Configuration Types
// ============================================================================

/**
 * Gas settings for EOA transactions
 */
export interface GasSettings {
  maxFeePerGas?: bigint;
  maxPriorityFeePerGas?: bigint;
}

/**
 * Gelato configuration for gasless transactions
 */
export interface GelatoConfig {
  /** Gelato API key for sponsored transactions */
  apiKey: string;
  /** Viem wallet client for signing */
  walletClient: WalletClient;
}

/**
 * EOA (Externally Owned Account) configuration
 */
export interface EOAConfig {
  /** Private key for signing transactions */
  privateKey: Hex;
  /** Optional gas settings */
  gasSettings?: GasSettings;
}

/**
 * Contract addresses configuration
 */
export interface ContractAddresses {
  trading: Address;
  tradingStorage: Address;
  usdc: Address;
}

/**
 * Main SDK configuration
 */
export interface AvantisConfig {
  /** RPC URL for Base chain */
  rpcUrl: string;
  /** Public client for reading blockchain state */
  publicClient: PublicClient;
  /** Chain ID (default: 8453 for Base mainnet) */
  chainId: number;
  /** Contract addresses (defaults to Base mainnet) */
  contracts: ContractAddresses;
  /** Gelato config for gasless transactions (optional) */
  gelato?: GelatoConfig;
  /** EOA config for direct transactions (optional) */
  eoa?: EOAConfig;
  /** Builder code suffix for transaction tracking */
  builderCode?: Hex;
}

/**
 * Options for creating SDK configuration
 */
export interface CreateConfigOptions {
  /** RPC URL for Base chain */
  rpcUrl: string;
  /** Optional custom contract addresses (defaults to Base mainnet) */
  contracts?: Partial<ContractAddresses>;
  /** Gelato config for gasless transactions */
  gelato?: GelatoConfig;
  /** EOA config for direct transactions */
  eoa?: EOAConfig;
  /** Builder code suffix for transaction tracking */
  builderCode?: Hex;
}

// ============================================================================
// Trade Types
// ============================================================================

/**
 * Trade type enum matching contract values
 */
export enum TradeType {
  MARKET = 0,
  STOP_LIMIT = 1,
  LIMIT = 2,
  MARKET_PNL = 3,
}

/**
 * Trade side
 */
export enum TradeSide {
  SHORT = false,
  LONG = true,
}

/**
 * Raw trade data structure matching the contract
 */
export interface TradeData {
  trader: Address;
  pairIndex: bigint;
  index: bigint;
  initialPosToken: bigint;
  positionSizeUSDC: bigint;
  openPrice: bigint;
  buy: boolean;
  leverage: bigint;
  tp: bigint;
  sl: bigint;
  timestamp: bigint;
  liqPrice: bigint;
}

/**
 * Parameters for opening a trade
 */
export interface OpenTradeParams {
  /** Pair index (e.g., 0 for BTC/USD) */
  pairIndex: number;
  /** Position size in USDC (6 decimals) */
  positionSizeUSDC: bigint;
  /** Open price (10 decimals) */
  openPrice: bigint;
  /** True for long, false for short */
  buy: boolean;
  /** Leverage (10 decimals, e.g., 10n * 10n**10n for 10x) */
  leverage: bigint;
  /** Take profit price (10 decimals), 0 for no TP */
  tp: bigint;
  /** Stop loss price (10 decimals), 0 for no SL */
  sl: bigint;
  /** Trade type (market, limit, stop-limit) */
  tradeType: TradeType;
  /** Slippage tolerance (10 decimals, e.g., 1% = 0.01 * 10^10) */
  slippage: bigint;
  /** Execution fee in wei (required for market orders) */
  executionFee: bigint;
  /** Optional liquidation price (10 decimals) */
  liqPrice?: bigint;
}

/**
 * Parameters for closing a trade
 */
export interface CloseTradeParams {
  /** Pair index */
  pairIndex: number;
  /** Trade index within the pair */
  index: number;
  /** Amount of collateral to close (6 decimals for USDC) */
  collateralToClose: bigint;
  /** Execution fee in wei */
  executionFee: bigint;
}

/**
 * Parameters for canceling a limit order
 */
export interface CancelLimitOrderParams {
  /** Pair index */
  pairIndex: number;
  /** Order index within the pair */
  index: number;
}

/**
 * Parameters for USDC approval
 */
export interface ApproveUSDCParams {
  /** Amount to approve (6 decimals), use maxUint256 for unlimited */
  amount: bigint;
}

// ============================================================================
// Transaction Types
// ============================================================================

/**
 * Transaction execution mode
 */
export type TransactionMode = 'gelato' | 'eoa';

/**
 * Internal transaction request
 */
export interface TransactionRequest {
  address: Address;
  abi: Abi;
  functionName: string;
  args: unknown[];
  value?: bigint;
}

/**
 * Transaction result
 */
export interface TransactionResult {
  /** Transaction hash */
  hash: Hash;
  /** Whether the transaction was successful */
  success: boolean;
}

// ============================================================================
// Error Types
// ============================================================================

/**
 * SDK Error codes
 */
export enum AvantisErrorCode {
  CONFIG_INVALID = 'CONFIG_INVALID',
  NO_WALLET_CONFIGURED = 'NO_WALLET_CONFIGURED',
  GELATO_NOT_CONFIGURED = 'GELATO_NOT_CONFIGURED',
  EOA_NOT_CONFIGURED = 'EOA_NOT_CONFIGURED',
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
  GELATO_RELAY_FAILED = 'GELATO_RELAY_FAILED',
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  INVALID_PARAMS = 'INVALID_PARAMS',
}

/**
 * Custom SDK error
 */
export class AvantisError extends Error {
  code: AvantisErrorCode;
  details?: unknown;

  constructor(code: AvantisErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = 'AvantisError';
    this.code = code;
    this.details = details;
  }
}
