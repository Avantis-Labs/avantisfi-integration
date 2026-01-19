import type { Address } from 'viem';
import type { ContractAddresses } from '../types.js';

/**
 * Base Mainnet contract addresses (Chain ID: 8453)
 */
export const BASE_MAINNET_ADDRESSES: ContractAddresses = {
  trading: '0x5ef14d2e2ce3a273d63e17f1acfb6c5f06d44a30' as Address,
  tradingStorage: '0x51a99500e6D96e06bFe99B0bd07F9c89b2A4d8A3' as Address,
  usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as Address,
};

/**
 * Base Sepolia testnet contract addresses (Chain ID: 84532)
 * Note: Update these addresses when testnet contracts are deployed
 */
export const BASE_SEPOLIA_ADDRESSES: ContractAddresses = {
  trading: '0x0000000000000000000000000000000000000000' as Address,
  tradingStorage: '0x0000000000000000000000000000000000000000' as Address,
  usdc: '0x0000000000000000000000000000000000000000' as Address,
};

/**
 * Get contract addresses by chain ID
 */
export function getAddressesByChainId(chainId: number): ContractAddresses {
  switch (chainId) {
    case 8453:
      return BASE_MAINNET_ADDRESSES;
    case 84532:
      return BASE_SEPOLIA_ADDRESSES;
    default:
      return BASE_MAINNET_ADDRESSES;
  }
}
