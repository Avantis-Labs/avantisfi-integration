import type { Address } from 'viem';
import type {
  AvantisConfig,
  ApproveUSDCParams,
  TransactionResult,
} from '../types.js';
import { AvantisError, AvantisErrorCode } from '../types.js';
import { executeTransaction } from '../transaction.js';
import { getTraderAddress } from '../config.js';
import { usdcAbi } from '../contracts/abis/usdc.js';

/** Maximum uint256 value for unlimited approval */
export const MAX_UINT256 = 2n ** 256n - 1n;

/** Default approval amount (25,000 USDC) */
export const DEFAULT_APPROVAL_AMOUNT = 25000n * 10n ** 6n;

/**
 * Approve USDC spending for the Trading contract
 *
 * @param config - SDK configuration
 * @param params - Approval parameters
 * @returns Transaction result
 *
 * @example
 * ```typescript
 * import { createConfig, approveUSDC, MAX_UINT256 } from '@avantis/sdk';
 *
 * const config = createConfig({
 *   rpcUrl: 'https://mainnet.base.org',
 *   eoa: { privateKey: '0x...' },
 * });
 *
 * // Approve unlimited USDC
 * const result = await approveUSDC(config, {
 *   amount: MAX_UINT256,
 * });
 *
 * // Or approve a specific amount
 * const result2 = await approveUSDC(config, {
 *   amount: 1000n * 10n**6n, // 1000 USDC
 * });
 * ```
 */
export async function approveUSDC(
  config: AvantisConfig,
  params: ApproveUSDCParams
): Promise<TransactionResult> {
  if (params.amount <= 0n) {
    throw new AvantisError(
      AvantisErrorCode.INVALID_PARAMS,
      'Approval amount must be greater than 0'
    );
  }

  return executeTransaction(config, {
    address: config.contracts.usdc,
    abi: usdcAbi,
    functionName: 'approve',
    args: [config.contracts.tradingStorage, params.amount],
  });
}

/**
 * Check USDC allowance for the Trading contract
 *
 * @param config - SDK configuration
 * @param owner - Optional owner address (defaults to trader address)
 * @returns Current allowance in USDC (6 decimals)
 */
export async function getUSDCAllowance(
  config: AvantisConfig,
  owner?: Address
): Promise<bigint> {
  const ownerAddress = owner ?? await getTraderAddress(config);

  const allowance = await config.publicClient.readContract({
    address: config.contracts.usdc,
    abi: usdcAbi,
    functionName: 'allowance',
    args: [ownerAddress, config.contracts.tradingStorage],
  });

  return allowance as bigint;
}

/**
 * Check USDC balance
 *
 * @param config - SDK configuration
 * @param address - Optional address to check (defaults to trader address)
 * @returns USDC balance (6 decimals)
 */
export async function getUSDCBalance(
  config: AvantisConfig,
  address?: Address
): Promise<bigint> {
  const targetAddress = address ?? await getTraderAddress(config);

  const balance = await config.publicClient.readContract({
    address: config.contracts.usdc,
    abi: usdcAbi,
    functionName: 'balanceOf',
    args: [targetAddress],
  });

  return balance as bigint;
}

/**
 * Check if sufficient USDC is approved for a trade
 *
 * @param config - SDK configuration
 * @param requiredAmount - Required amount in USDC (6 decimals)
 * @returns True if sufficient allowance exists
 */
export async function hasSufficientAllowance(
  config: AvantisConfig,
  requiredAmount: bigint
): Promise<boolean> {
  const allowance = await getUSDCAllowance(config);
  return allowance >= requiredAmount;
}

/**
 * Approve USDC if needed (checks current allowance first)
 *
 * @param config - SDK configuration
 * @param requiredAmount - Required amount in USDC (6 decimals)
 * @param approvalAmount - Amount to approve if needed (defaults to max uint256)
 * @returns Transaction result or null if no approval needed
 */
export async function approveUSDCIfNeeded(
  config: AvantisConfig,
  requiredAmount: bigint,
  approvalAmount: bigint = MAX_UINT256
): Promise<TransactionResult | null> {
  const hasAllowance = await hasSufficientAllowance(config, requiredAmount);

  if (hasAllowance) {
    return null;
  }

  return approveUSDC(config, { amount: approvalAmount });
}
