// components/RealTrading.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { ArrowUpDown, TrendingUp, AlertTriangle, CheckCircle, ExternalLink, Zap } from 'lucide-react';
import { useAccount } from 'wagmi';
import { useSwap } from '../hooks/useSwap';
import type { Address } from 'viem';

interface RealTradingProps {
  onTradeSuccess: (xpGained: number, tradeVolume?: number) => void;
}

const RealTrading: React.FC<RealTradingProps> = ({ onTradeSuccess }) => {
  const [tokenIn, setTokenIn] = useState<Address>('0x4200000000000000000000000000000000000006'); // WETH
  const [tokenOut, setTokenOut] = useState<Address>('0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'); // USDC
  const [amountIn, setAmountIn] = useState('');
  const [amountOut, setAmountOut] = useState('');
  const [slippage, setSlippage] = useState(0.5);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { isConnected } = useAccount();
  const { 
    executeSwap, 
    getTokenBalance, 
    getQuote, 
    isSwapping, 
    lastSwap, 
    TOKENS, 
    TOKEN_INFO 
  } = useSwap();

  const [balanceIn, setBalanceIn] = useState('0');
  const [balanceOut, setBalanceOut] = useState('0');

  // Load balances
  useEffect(() => {
    if (isConnected) {
      getTokenBalance(tokenIn).then(setBalanceIn).catch(() => setBalanceIn('0'));
      getTokenBalance(tokenOut).then(setBalanceOut).catch(() => setBalanceOut('0'));
    }
  }, [tokenIn, tokenOut, isConnected]);

  // Get quote when amount changes
  useEffect(() => {
    if (amountIn && parseFloat(amountIn) > 0) {
      getQuote(tokenIn, tokenOut, amountIn)
        .then(quote => setAmountOut(quote.amountOut))
        .catch(() => setAmountOut('0'));
    } else {
      setAmountOut('');
    }
  }, [amountIn, tokenIn, tokenOut]);

  const handleSwapTokens = () => {
    const tempToken = tokenIn;
    const tempAmount = amountIn;
    
    setTokenIn(tokenOut);
    setTokenOut(tempToken);
    setAmountIn(amountOut);
    setAmountOut(tempAmount);
  };

  const handleSwap = async () => {
    if (!amountIn || parseFloat(amountIn) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    try {
      const result = await executeSwap({
        tokenIn,
        tokenOut,
        amountIn,
        slippage
      });

      if (result.hash) {
        // Enhanced XP calculation based on token type and trade size - AERO removed
        let usdValue = 0;
        
        if (tokenIn === TOKENS.USDC) {
          usdValue = parseFloat(amountIn);
        } else if (tokenIn === TOKENS.WETH) {
          usdValue = parseFloat(amountIn) * 2500;
        } else if (tokenIn === TOKENS.DEGEN) {
          usdValue = parseFloat(amountIn) * 0.01; // $0.01 per DEGEN
        }

        // XP calculation with category bonuses
        const baseXP = Math.floor(usdValue / 10) + 20; // $10 = 1 XP + base 20 XP
        
        let categoryMultiplier = 1.0;
        const tokenCategory = TOKEN_INFO[tokenIn]?.category;
        
        if (tokenCategory === 'Meme') {
          categoryMultiplier = 1.5; // 50% bonus for meme tokens like DEGEN
        } else if (tokenCategory === 'DeFi') {
          categoryMultiplier = 1.2; // 20% bonus for DeFi tokens
        }
        
        const xpGained = Math.floor(baseXP * categoryMultiplier);
        
        onTradeSuccess(xpGained, usdValue);
        
        // Show success message
        const tokenInSymbol = TOKEN_INFO[tokenIn]?.symbol;
        const tokenOutSymbol = TOKEN_INFO[tokenOut]?.symbol;
        alert(`🎉 Swap Successful!\n${tokenInSymbol} → ${tokenOutSymbol}\n+${xpGained} XP gained!\nTx: ${result.hash?.slice(0, 10)}...`);
        
        // Reset form
        setAmountIn('');
        setAmountOut('');
      } else if (result.error) {
        alert(`❌ Swap failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Swap error:', error);
      alert('❌ Swap failed: Unknown error');
    }
  };

  const tokenOptions = [
    { address: TOKENS.WETH, ...TOKEN_INFO[TOKENS.WETH] },
    { address: TOKENS.USDC, ...TOKEN_INFO[TOKENS.USDC] },
    { address: TOKENS.DEGEN, ...TOKEN_INFO[TOKENS.DEGEN] },
  ];

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold flex items-center">
          <TrendingUp className="w-5 h-5 text-green-400 mr-2" />
          Base Trading (Safe Mode)
        </h2>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-green-400">3 Stable Tokens</span>
        </div>
      </div>

      {/* Swap Interface */}
      <div className="space-y-4">
        {/* Token In */}
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-400">From</span>
            <span className="text-sm text-gray-400">
              Balance: {balanceIn} {TOKEN_INFO[tokenIn]?.symbol}
            </span>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={tokenIn}
              onChange={(e) => setTokenIn(e.target.value as Address)}
              className="bg-gray-600 rounded-lg px-3 py-2 text-white min-w-[120px]"
            >
              {tokenOptions.map((token) => (
                <option key={token.address} value={token.address}>
                  {token.symbol}
                </option>
              ))}
            </select>
            
            <input
              type="number"
              value={amountIn}
              onChange={(e) => setAmountIn(e.target.value)}
              placeholder="0.0"
              className="flex-1 bg-transparent text-right text-xl font-semibold focus:outline-none"
            />
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center">
          <button
            onClick={handleSwapTokens}
            className="bg-gray-600 hover:bg-gray-500 p-2 rounded-lg transition-colors"
          >
            <ArrowUpDown className="w-4 h-4" />
          </button>
        </div>

        {/* Token Out */}
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-400">To</span>
            <span className="text-sm text-gray-400">
              Balance: {balanceOut} {TOKEN_INFO[tokenOut]?.symbol}
            </span>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={tokenOut}
              onChange={(e) => setTokenOut(e.target.value as Address)}
              className="bg-gray-600 rounded-lg px-3 py-2 text-white min-w-[120px]"
            >
              {tokenOptions.map((token) => (
                <option key={token.address} value={token.address}>
                  {token.symbol}
                </option>
              ))}
            </select>
            
            <div className="flex-1 text-right text-xl font-semibold text-gray-300">
              {amountOut || '0.0'}
            </div>
          </div>
        </div>

        {/* Advanced Settings */}
        <div className="border-t border-gray-600 pt-4">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-gray-400 hover:text-white mb-2"
          >
            Advanced Settings {showAdvanced ? '▼' : '▶'}
          </button>
          
          {showAdvanced && (
            <div className="bg-gray-700 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Slippage Tolerance</span>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    value={slippage}
                    onChange={(e) => setSlippage(parseFloat(e.target.value) || 0.5)}
                    step={0.1}
                    min={0.1}
                    max={5}
                    className="bg-gray-600 rounded px-2 py-1 text-sm w-16 text-center"
                  />
                  <span className="text-sm">%</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Swap Button */}
        <button
          onClick={handleSwap}
          disabled={!isConnected || isSwapping || !amountIn || parseFloat(amountIn) <= 0}
          className={`w-full py-4 px-4 rounded-lg font-semibold text-lg transition-all duration-300 ${
            !isConnected
              ? 'bg-gray-600 cursor-not-allowed opacity-50'
              : isSwapping
              ? 'bg-gray-600 cursor-not-allowed'
              : 'bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 shadow-lg hover:shadow-xl'
          }`}
        >
          {!isConnected ? (
            'Connect Wallet'
          ) : isSwapping ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Swapping...
            </div>
          ) : (
            <div className="flex items-center justify-center">
              <Zap className="w-5 h-5 mr-2" />
              Swap Tokens
            </div>
          )}
        </button>

        {/* Last Transaction */}
        {lastSwap && (
          <div className={`rounded-lg p-3 ${lastSwap.hash ? 'bg-green-900/20 border border-green-500/30' : 'bg-red-900/20 border border-red-500/30'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {lastSwap.hash ? (
                  <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-400 mr-2" />
                )}
                <span className="text-sm">
                  {lastSwap.hash ? 'Swap Successful' : 'Swap Failed'}
                </span>
              </div>
              
              {lastSwap.hash && (
                <button
                  onClick={() => window.open(`https://basescan.org/tx/${lastSwap.hash}`, '_blank')}
                  className="flex items-center text-xs text-blue-400 hover:text-blue-300"
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  View on Basescan
                </button>
              )}
            </div>
            
            {lastSwap.error && (
              <p className="text-sm text-red-400 mt-1">{lastSwap.error}</p>
            )}
          </div>
        )}

        {/* Trading Info */}
        <div className="text-center text-sm text-gray-400 space-y-1">
          <p>🔥 DEGEN trades earn +50% XP bonus</p>
          <p>💎 Stable mode: Only tested tokens</p>
          <p>⚡ Real Base network simulation</p>
        </div>
      </div>
    </div>
  );
};

export default RealTrading;