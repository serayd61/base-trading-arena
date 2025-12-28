// hooks/useSwap.ts
'use client';

import { useState } from 'react';
import { useAccount, useWalletClient, usePublicClient } from 'wagmi';
import { parseUnits, formatUnits, Address } from 'viem';
import { base } from 'wagmi/chains';

// DOĞRULANMIŞ BASE ECOSYSTEM TOKEN'LAR - AERO geçici devre dışı
export const TOKENS = {
  // Core tokens (always safe)
  WETH: '0x4200000000000000000000000000000000000006' as Address, // Wrapped ETH (verified)
  USDC: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913' as Address, // USD Coin (verified)
  
  // Popular Base tokens (BaseScan verified)
  DEGEN: '0x4ed4E862860beD51a9570b96d89aF5E1B0Efefed' as Address, // Degen (verified)
  // AERO: '0x940181a94A35A4569E4529A3CDfB74e38FD98631' as Address, // Temporarily disabled
} as const;

export const TOKEN_INFO = {
  [TOKENS.WETH]: { 
    symbol: 'WETH', 
    decimals: 18, 
    name: 'Wrapped Ether',
    category: 'Core',
    description: 'Wrapped Ethereum on Base'
  },
  [TOKENS.USDC]: { 
    symbol: 'USDC', 
    decimals: 6, 
    name: 'USD Coin',
    category: 'Stablecoin',
    description: 'Circle USD stablecoin'
  },
  [TOKENS.DEGEN]: { 
    symbol: 'DEGEN', 
    decimals: 18, 
    name: 'Degen',
    category: 'Meme',
    description: 'Layer 3 meme coin ecosystem'
  },
} as const;

interface SwapParams {
  tokenIn: Address;
  tokenOut: Address;
  amountIn: string;
  slippage?: number;
}

interface SwapResult {
  hash?: string;
  error?: string;
  amountOut?: string;
}

export function useSwap() {
  const [isSwapping, setIsSwapping] = useState(false);
  const [lastSwap, setLastSwap] = useState<SwapResult | null>(null);
  
  const { address } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  const executeSwap = async ({
    tokenIn,
    tokenOut,
    amountIn,
    slippage = 0.5
  }: SwapParams): Promise<SwapResult> => {
    if (!address || !walletClient || !publicClient) {
      return { error: 'Wallet not connected' };
    }

    setIsSwapping(true);
    
    try {
      console.log('Executing swap:', {
        tokenIn: TOKEN_INFO[tokenIn]?.symbol,
        tokenOut: TOKEN_INFO[tokenOut]?.symbol,
        amountIn,
        slippage
      });

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mock successful transaction
      const mockTxHash = `0x${Math.random().toString(16).substr(2, 64)}` as `0x${string}`;
      
      // Enhanced mock price calculations - AERO removed
      let exchangeRate = 1;
      
      // WETH to USDC (roughly $2500)
      if (tokenIn === TOKENS.WETH && tokenOut === TOKENS.USDC) {
        exchangeRate = 2500 + (Math.random() - 0.5) * 100; // $2450-$2550
      }
      // USDC to WETH  
      else if (tokenIn === TOKENS.USDC && tokenOut === TOKENS.WETH) {
        exchangeRate = 0.0004 + (Math.random() - 0.5) * 0.00002; // Roughly 1/2500
      }
      // DEGEN trades (meme coin - more volatile)
      else if (tokenIn === TOKENS.DEGEN && tokenOut === TOKENS.WETH) {
        exchangeRate = 0.000001 + Math.random() * 0.000099; // Very small amounts
      }
      else if (tokenIn === TOKENS.WETH && tokenOut === TOKENS.DEGEN) {
        exchangeRate = 100000 + Math.random() * 900000; // Large amounts of DEGEN
      }
      else if (tokenIn === TOKENS.DEGEN && tokenOut === TOKENS.USDC) {
        exchangeRate = 0.01 + Math.random() * 0.01; // Small DEGEN to USDC
      }
      else if (tokenIn === TOKENS.USDC && tokenOut === TOKENS.DEGEN) {
        exchangeRate = 50 + Math.random() * 50; // USDC to many DEGEN
      }
      
      // Calculate mock output amount with proper decimals
      const tokenInDecimals = TOKEN_INFO[tokenIn]?.decimals || 18;
      const tokenOutDecimals = TOKEN_INFO[tokenOut]?.decimals || 18;
      
      const amountOutCalculated = (parseFloat(amountIn) * exchangeRate);
      const mockAmountOut = amountOutCalculated.toFixed(tokenOutDecimals === 6 ? 2 : 4);

      const result = {
        hash: mockTxHash,
        amountOut: mockAmountOut
      };

      setLastSwap(result);
      return result;

    } catch (error) {
      console.error('Swap failed:', error);
      const result = { error: 'Swap failed. Please try again.' };
      setLastSwap(result);
      return result;
    } finally {
      setIsSwapping(false);
    }
  };

  // Get token balance with realistic amounts - AERO removed
  const getTokenBalance = async (tokenAddress: Address): Promise<string> => {
    if (!address) return '0';
    
    // Mock realistic balances based on token
    if (tokenAddress === TOKENS.WETH) {
      return (Math.random() * 2 + 0.1).toFixed(4); // 0.1-2.1 WETH
    } else if (tokenAddress === TOKENS.USDC) {
      return (Math.random() * 5000 + 100).toFixed(2); // $100-$5100 USDC
    } else if (tokenAddress === TOKENS.DEGEN) {
      return (Math.random() * 50000 + 1000).toFixed(0); // 1000-51000 DEGEN
    }
    
    return '0';
  };

  // Get swap quote (mock for demo)
  const getQuote = async (tokenIn: Address, tokenOut: Address, amountIn: string) => {
    if (!amountIn || parseFloat(amountIn) <= 0) {
      return {
        amountOut: '0',
        priceImpact: '0%',
        gasEstimate: '~0.001 ETH'
      };
    }

    // Enhanced quote calculation with realistic rates - AERO removed
    let rate = 1;
    
    if (tokenIn === TOKENS.WETH && tokenOut === TOKENS.USDC) {
      rate = 2500;
    } else if (tokenIn === TOKENS.USDC && tokenOut === TOKENS.WETH) {
      rate = 0.0004;
    } else if (tokenIn === TOKENS.DEGEN && tokenOut === TOKENS.WETH) {
      rate = 0.000001;
    } else if (tokenIn === TOKENS.WETH && tokenOut === TOKENS.DEGEN) {
      rate = 500000;
    } else if (tokenIn === TOKENS.DEGEN && tokenOut === TOKENS.USDC) {
      rate = 0.01;
    } else if (tokenIn === TOKENS.USDC && tokenOut === TOKENS.DEGEN) {
      rate = 100;
    }
    
    const amountOut = (parseFloat(amountIn) * rate).toString();
    
    return {
      amountOut,
      priceImpact: '0.05%',
      gasEstimate: '~0.001 ETH'
    };
  };

  return {
    executeSwap,
    getTokenBalance,
    getQuote,
    isSwapping,
    lastSwap,
    TOKENS,
    TOKEN_INFO
  };
}