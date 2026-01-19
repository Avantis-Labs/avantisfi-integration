import { createPublicClient, http } from 'viem';
import { base } from 'viem/chains';
import type { PublicClient } from 'viem';
import type {
  AvantisConfig,
  CreateConfigOptions,
  ContractAddresses,
  AvantisError,
  AvantisErrorCode,
} from './types.js';
import { BASE_MAINNET_ADDRESSES } from './contracts/addresses.js';

/** Base chain ID */
export const BASE_CHAIN_ID = 8453;

/**
 * Creates an Avantis SDK configuration object
 *
 * @param options - Configuration options
 * @returns Configured AvantisConfig object
 *
 * @example
 * ```typescript
 * // Gelato gasless configuration
 * const config = createConfig({
 *   rpcUrl: 'https://mainnet.base.org',
 *   gelato: {
 *     apiKey: 'your-gelato-api-key',
 *     walletClient: viemWalletClient,
 *   },
 * });
 *
 * // EOA direct configuration
 * const config = createConfig({
 *   rpcUrl: 'https://mainnet.base.org',
 *   eoa: {
 *     privateKey: '0x...',
 *     gasSettings: {
 *       maxFeePerGas: 1000000000n,
 *       maxPriorityFeePerGas: 100000000n,
 *     },
 *   },
 * });
 * ```
 */
export function createConfig(options: CreateConfigOptions): AvantisConfig {
  const { rpcUrl, contracts: customContracts, gelato, eoa } = options;

  // Validate that at least one wallet method is configured
  console.log("here")
  if (!gelato && !eoa) {
    throw {
      name: 'AvantisError',
      code: 'NO_WALLET_CONFIGURED' as AvantisErrorCode,
      message: 'Either gelato or eoa configuration must be provided',
    } as AvantisError;
  }
  console.log("here2")

  // Create public client for reading blockchain state
  const publicClient = createPublicClient({
    chain: base,
    transport: http(rpcUrl),
  });

  // Merge custom contracts with defaults
  const contracts: ContractAddresses = {
    ...BASE_MAINNET_ADDRESSES,
    ...customContracts,
  };

  return {
    rpcUrl,
    publicClient: publicClient as PublicClient,
    chainId: BASE_CHAIN_ID,
    contracts,
    gelato,
    eoa,
  };
}

/**
 * Get the trader address from the config
 * Returns the address that will be used for transactions
 */
export async function getTraderAddress(config: AvantisConfig): Promise<`0x${string}`> {
  console.log({config})
  if (config.gelato?.privateKeyAccount) {
    const address = await config.gelato.privateKeyAccount.address;
    if (!address) {
      throw {
        name: 'AvantisError',
        code: 'GELATO_NOT_CONFIGURED' as AvantisErrorCode,
        message: 'No address found in Gelato wallet client',
      } as AvantisError;
    }
    return address;
  }

  if (config.eoa?.privateKey) {
    // Derive address from private key using viem
    const { privateKeyToAccount } = await import('viem/accounts');
    const account = privateKeyToAccount(config.eoa.privateKey);
    return account.address;
  }
  

  throw {
    name: 'AvantisError',
    code: 'NO_WALLET_CONFIGURED' as AvantisErrorCode,
    message: 'No wallet configured',
  } as AvantisError;
}

/**
 * Get the current timestamp in seconds
 */
export function getCurrentTimestamp(): bigint {
  return BigInt(Math.floor(Date.now() / 1000));
}
