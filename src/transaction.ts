import {
  encodeFunctionData,
  createWalletClient,
  http,
  type Abi,
  type Hash,
  type Hex,
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { base } from 'viem/chains';
import { sendTransactionSync, sponsored, StatusCode, toGelatoSmartAccount } from '@gelatocloud/gasless';
import type {
  AvantisConfig,
  TransactionRequest,
  TransactionResult,
  TransactionMode,
} from './types';
import { AvantisError, AvantisErrorCode } from './types';
import { Attribution } from 'ox/erc8021';

const AVANTIS_BUILDER_CODE = 'bc_scxiima9';

/**
 * Gets the data suffix for Avantis builder code using the ox library
 * This uses ERC-8021 compliant encoding via the Attribution utility
 * @returns Hex-encoded data suffix ready to append to transaction calldata
 */
export function getBuilderCode(): Hex {
  if (!AVANTIS_BUILDER_CODE) {
    throw new Error('NEXT_PUBLIC_AVANTIS_BUILDER_CODE environment variable is not set');
  }

  return Attribution.toDataSuffix({
    codes: [AVANTIS_BUILDER_CODE],
  }) as Hex;
}




/**
 * Encode nonce for Gelato transactions
 * @param key - Up to 192 bits for key
 * @param seq - Up to 64 bits for sequence
 */
export function encodeNonce(key: bigint, seq: bigint): bigint {
  return (key << 64n) | seq;
}

const builderCode = getBuilderCode();


/**
 * Determine the transaction mode based on config
 */
export function getTransactionMode(config: AvantisConfig): TransactionMode {
  if (config.gelato) {
    return 'gelato';
  }
  return 'eoa';
}

/**
 * Execute a transaction using Gelato gasless relay
 */
async function executeGelatoTransaction(
  config: AvantisConfig,
  request: TransactionRequest
): Promise<TransactionResult> {
  if (!config.gelato) {
    throw new AvantisError(
      AvantisErrorCode.GELATO_NOT_CONFIGURED,
      'Gelato configuration is required for gasless transactions'
    );
  }

  const { privateKeyAccount } = config.gelato;
  const { address, abi, functionName, args} = request;

  const client = createWalletClient({
    account: privateKeyAccount,
    chain: base,
    transport: http(config.rpcUrl),
  });
  
  const gelatoAccount = toGelatoSmartAccount({
    client,
    owner: privateKeyAccount,
  });

  
  const deployed = await gelatoAccount.isDeployed();
  
  // Encode function call data
  const calldata = encodeFunctionData({
    abi: abi,
    functionName,
    args: args,
  });


  // Prepare call with optional value
  const calls = [
    {
      to: address,
      data: calldata,
      value: BigInt(0),
    },
  ];
  
  const authorizationList = deployed
  ? undefined
  : await gelatoAccount.signAuthorization();
  
  const data = await gelatoAccount.encodeCallData({
    calls,
    nonce: encodeNonce(BigInt(Date.now()), 0n),
  });
  
  
  const dataWithSuffix = (data + builderCode.slice(2)) as Hex;


  
  const relayerHttpTransport = http(`https://api.gelato.cloud/rpc`, {
    fetchOptions: {
      headers: {
        'X-API-Key': config.gelato.apiKey,
      },
    },
  })({});
  

  try {
    const result = await sendTransactionSync(relayerHttpTransport, {
      authorizationList: authorizationList ? [authorizationList] : undefined,
      chainId: gelatoAccount.chain.id,
      data: dataWithSuffix,
      to: gelatoAccount.address,
      payment: sponsored(),
    });

    if (!result) {
      throw new AvantisError(
        AvantisErrorCode.GELATO_RELAY_FAILED,
        'Gelato relay returned no result'
      );
    }

    if (result.status === StatusCode.Included) {
      return {
        hash: result.receipt.transactionHash as Hash,
        success: true,
      };
    }

    throw new AvantisError(
      AvantisErrorCode.GELATO_RELAY_FAILED,
      result.message ?? 'Gelato relay failed',
      { status: result.status }
    );
  } catch (error) {
    if (error instanceof AvantisError) {
      throw error;
    }
    throw new AvantisError(
      AvantisErrorCode.GELATO_RELAY_FAILED,
      `Gelato transaction failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      { originalError: error }
    );
  }
}

/**
 * Execute a transaction using EOA (direct transaction)
 */
async function executeEOATransaction(
  config: AvantisConfig,
  request: TransactionRequest
): Promise<TransactionResult> {
  if (!config.eoa) {
    throw new AvantisError(
      AvantisErrorCode.EOA_NOT_CONFIGURED,
      'EOA configuration is required for direct transactions'
    );
  }

  const { privateKey, gasSettings } = config.eoa;
  const { address, abi, functionName, args, value } = request;

  // Create account from private key
  const account = privateKeyToAccount(privateKey);

  // Create wallet client
  const walletClient = createWalletClient({
    account,
    chain: base,
    transport: http(config.rpcUrl),
  });

  // Encode function call data
  let calldata = encodeFunctionData({
    abi: abi as Abi,
    functionName,
    args: args as readonly unknown[],
  });

  try {
    // Estimate gas
    const gasLimit = await config.publicClient.estimateContractGas({
      address,
      abi: abi as Abi,
      functionName,
      args: args as readonly unknown[],
      value: value ?? 0n,
      account: account.address,
    });

    // Add 30% buffer to gas limit
    const adjustedGasLimit = (gasLimit * 13n) / 10n;

    // Get gas prices if not provided
    let maxFeePerGas = gasSettings?.maxFeePerGas;
    let maxPriorityFeePerGas = gasSettings?.maxPriorityFeePerGas;

    if (!maxFeePerGas || !maxPriorityFeePerGas) {
      const feeData = await config.publicClient.estimateFeesPerGas();
      maxFeePerGas = maxFeePerGas ?? feeData.maxFeePerGas ?? 1000000000n;
      maxPriorityFeePerGas = maxPriorityFeePerGas ?? feeData.maxPriorityFeePerGas ?? 100000000n;
    }

    // Send transaction
    const hash = await walletClient.sendTransaction({
      to: address,
      data: calldata,
      value: value ?? 0n,
      gas: adjustedGasLimit,
      maxFeePerGas,
      maxPriorityFeePerGas,
    });

    // Wait for receipt
    const receipt = await config.publicClient.waitForTransactionReceipt({ hash });

    return {
      hash,
      success: receipt.status === 'success',
    };
  } catch (error) {
    throw new AvantisError(
      AvantisErrorCode.TRANSACTION_FAILED,
      `EOA transaction failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      { originalError: error }
    );
  }
}

/**
 * Execute a transaction using the configured method (Gelato or EOA)
 *
 * @param config - SDK configuration
 * @param request - Transaction request details
 * @returns Transaction result with hash and success status
 */
export async function executeTransaction(
  config: AvantisConfig,
  request: TransactionRequest
): Promise<TransactionResult> {
  const mode = getTransactionMode(config);

  if (mode === 'gelato') {
    return executeGelatoTransaction(config, request);
  }

  return executeEOATransaction(config, request);
}

/**
 * Execute a transaction and wait for confirmation
 * Same as executeTransaction but ensures we wait for the receipt
 */
export async function executeTransactionAndWait(
  config: AvantisConfig,
  request: TransactionRequest
): Promise<TransactionResult> {
  const result = await executeTransaction(config, request);

  // For EOA, we already wait. For Gelato, the sync call also waits.
  // But let's double-check by fetching the receipt
  if (result.success) {
    try {
      const receipt = await config.publicClient.waitForTransactionReceipt({
        hash: result.hash,
      });
      return {
        hash: result.hash,
        success: receipt.status === 'success',
      };
    } catch {
      // If we can't get receipt, trust the original result
      return result;
    }
  }

  return result;
}
