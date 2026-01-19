import type { Address } from 'viem';
import type { ContractAddresses } from '../types.js';

/**
 * Base Mainnet contract addresses (Chain ID: 8453)
 */
export const BASE_MAINNET_ADDRESSES: ContractAddresses = {
  trading: '0x44914408af82bc9983bbb330e3578e1105e11d4e',
  tradingStorage: '0x8a311D7048c35985aa31C131B9A13e03a5f7422d',
  usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
};

/**
 * Base Sepolia testnet contract addresses (Chain ID: 84532)
 * Note: Update these addresses when testnet contracts are deployed
 */
export const BASE_SEPOLIA_ADDRESSES: ContractAddresses = {
  trading: '0xB3052Be2eB17035568A8B52d60362E89baCE1CcD',
  tradingStorage: '0xC42bA6D0c7CC3Fa8Dbd88D96F4BE6B58d5f8d8eB' as Address,
  usdc: '0xeA62DF0296f5063A27fBBBe5B4A3673881d2f9Fd' as Address,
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
