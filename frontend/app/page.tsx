'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../lib/contract';

export default function Home() {
  const { address, isConnected } = useAccount();
  const [traderName, setTraderName] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { 
    writeContract, 
    isPending: isWritePending,
    data: hash,
    error: writeError 
  } = useWriteContract();

  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash,
  });

  const { data: traderData, refetch: refetchTrader } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: CONTRACT_ABI,
    functionName: 'traders',
    args: address ? [address] : undefined,
  });

  const handleRegister = async () => {
    console.log('Register button clicked!', traderName);
    if (!traderName) {
      console.log('No trader name entered');
      return;
    }
    
    console.log('Calling writeContract...');
    
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'registerTrader',
      args: [traderName, '0x0000000000000000000000000000000000000000'],
    });
  };

  const isRegistered = traderData && traderData[5];

  if (!mounted) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Base Trading Arena</h1>
          <ConnectButton />
        </div>

        {!isConnected ? (
          <div className="text-center py-20">
            <h2 className="text-xl mb-4">Connect Your Wallet</h2>
          </div>
        ) : !isRegistered ? (
          <div className="bg-gray-800 p-6 rounded">
            <h2 className="text-xl mb-4">Register as Trader</h2>
            <input
              type="text"
              placeholder="Enter trader name"
              value={traderName}
              onChange={(e) => setTraderName(e.target.value)}
              className="w-full bg-gray-700 text-white p-3 rounded mb-4"
            />
            <button
              onClick={handleRegister}
              disabled={!traderName || isWritePending || isConfirming}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 p-3 rounded"
            >
              {isWritePending ? 'Requesting...' : isConfirming ? 'Confirming...' : 'Register'}
            </button>
            
            {writeError && (
              <div className="mt-4 p-3 bg-red-900/50 border border-red-500 rounded">
                <p className="text-red-300">Error: {writeError.message}</p>
              </div>
            )}
            
            {hash && (
              <div className="mt-4 p-3 bg-blue-900/50 border border-blue-500 rounded">
                <p className="text-blue-300">Transaction Hash: {hash}</p>
                <a 
                  href={`https://sepolia.basescan.org/tx/${hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-300 underline"
                >
                  View on Basescan
                </a>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-gray-800 p-6 rounded">
            <h2 className="text-xl mb-4">Welcome {traderData[0]}!</h2>
            <p>Level: {traderData[4].toString()}</p>
            <p>XP: {traderData[3].toString()}</p>
          </div>
        )}
      </div>
    </div>
  );
}
