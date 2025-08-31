'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, Trophy, Target, Users, Zap, Star, Wallet } from 'lucide-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';

const Dashboard = () => {
  const [xp, setXp] = useState(150);
  const [level, setLevel] = useState(2);
  const [totalTrades, setTotalTrades] = useState(12);
  const [isTrading, setIsTrading] = useState(false);
  const [dailyTrades, setDailyTrades] = useState(3);
  const [mounted, setMounted] = useState(false);
  
  // Wallet bağlantısı durumu
  const { isConnected, address } = useAccount();

  // Hydration fix için
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleTestTrade = async () => {
    if (!isConnected) {
      alert('Please connect your wallet first!');
      return;
    }

    setIsTrading(true);
    
    // Simulate trade delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Random XP between 15-45
    const xpGained = Math.floor(Math.random() * 30) + 15;
    
    setXp(prev => prev + xpGained);
    setTotalTrades(prev => prev + 1);
    setDailyTrades(prev => prev + 1);
    
    // Check level up
    const newLevel = Math.floor((xp + xpGained) / 100) + 1;
    if (newLevel > level) {
      setLevel(newLevel);
      alert(`🎉 Level UP! You're now level ${newLevel}! +${xpGained} XP gained!`);
    } else {
      alert(`✅ Trade successful! +${xpGained} XP gained!`);
    }
    
    setIsTrading(false);
  };

  const xpProgress = (xp % 100);

  // Mock challenges
  const challenges = [
    { id: 1, title: "Daily Trader", desc: "Complete 5 trades today", progress: dailyTrades, target: 5, reward: 100 },
    { id: 2, title: "XP Hunter", desc: "Earn 200 XP", progress: xp, target: 200, reward: 50 },
    { id: 3, title: "Consistency", desc: "Trade for 3 days straight", progress: 1, target: 3, reward: 150 }
  ];

  // Mock leaderboard
  const topTraders = [
    { rank: 1, address: "0x1234...5678", xp: 2450, level: 25 },
    { rank: 2, address: "0x2345...6789", xp: 2100, level: 22 },
    { rank: 3, address: "0x3456...7890", xp: 1890, level: 19 },
    { 
      rank: 4, 
      address: mounted && address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "You", 
      xp: xp, 
      level: level 
    }
  ];

  // Loading state için
  if (!mounted) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading Base Trading Arena...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header with Connect Button */}
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2">
              Base Trading Arena
            </h1>
            <p className="text-gray-400">Trade, Earn XP, Climb the Leaderboard</p>
          </div>
          <div className="flex items-center gap-4">
            <ConnectButton />
          </div>
        </div>

        {/* Wallet Status */}
        {isConnected && (
          <div className="mb-6 bg-green-900/20 border border-green-500/30 rounded-lg p-4">
            <div className="flex items-center">
              <Wallet className="w-5 h-5 text-green-400 mr-2" />
              <span className="text-green-400 font-semibold">
                Wallet Connected: {address?.slice(0, 6)}...{address?.slice(-4)}
              </span>
            </div>
          </div>
        )}

        {!isConnected && (
          <div className="mb-6 bg-red-900/20 border border-red-500/30 rounded-lg p-4">
            <div className="flex items-center">
              <Wallet className="w-5 h-5 text-red-400 mr-2" />
              <span className="text-red-400 font-semibold">
                Please connect your wallet to start trading
              </span>
            </div>
          </div>
        )}

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* User Stats Card */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center">
                <Star className="w-5 h-5 text-yellow-400 mr-2" />
                Your Stats
              </h2>
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                Level {level}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-300">Current XP:</span>
                <span className="text-blue-400 font-semibold">{xp}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-300">Total Trades:</span>
                <span className="text-green-400 font-semibold">{totalTrades}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-300">Daily Trades:</span>
                <span className="text-purple-400 font-semibold">{dailyTrades}</span>
              </div>

              {/* XP Progress Bar */}
              <div className="mt-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Progress to Level {level + 1}</span>
                  <span className="text-gray-400">{xpProgress}/100</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500" 
                    style={{ width: `${xpProgress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Test Trading Card */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 text-green-400 mr-2" />
              Test Trading
            </h2>
            
            <div className="mb-6">
              <div className="bg-gray-700 rounded-lg p-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400 mb-1">ETH/USDC</div>
                  <div className="text-gray-400 text-sm">Simulated Pair</div>
                </div>
              </div>

              <button
                onClick={handleTestTrade}
                disabled={isTrading || !isConnected}
                className={`w-full py-4 px-4 rounded-lg font-semibold text-lg transition-all duration-300 ${
                  !isConnected
                    ? 'bg-gray-600 cursor-not-allowed opacity-50'
                    : isTrading 
                    ? 'bg-gray-600 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 shadow-lg hover:shadow-xl'
                }`}
              >
                {!isConnected ? (
                  <div className="flex items-center justify-center">
                    <Wallet className="w-5 h-5 mr-2" />
                    Connect Wallet First
                  </div>
                ) : isTrading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Trading...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Zap className="w-5 h-5 mr-2" />
                    Execute Test Trade
                  </div>
                )}
              </button>

              <div className="mt-4 text-center text-sm text-gray-400">
                {isConnected 
                  ? "Earn 15-45 XP per trade • No real funds required"
                  : "Connect your wallet to start trading"
                }
              </div>
            </div>
          </div>

          {/* Quick Leaderboard Card */}
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Trophy className="w-5 h-5 text-yellow-400 mr-2" />
              Top Traders
            </h2>
            
            <div className="space-y-3">
              {topTraders.slice(0, 4).map((trader) => (
                <div 
                  key={trader.rank} 
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    trader.address.includes('0x') && address && trader.address.includes(address.slice(0, 6))
                      ? 'bg-blue-900/30 border border-blue-500/30' 
                      : 'bg-gray-700'
                  }`}
                >
                  <div className="flex items-center">
                    <span className="text-lg mr-3">
                      {trader.rank === 1 ? '🥇' : trader.rank === 2 ? '🥈' : trader.rank === 3 ? '🥉' : `#${trader.rank}`}
                    </span>
                    <div>
                      <div className="font-medium text-sm">
                        {trader.address.includes('0x') && address && trader.address.includes(address.slice(0, 6)) ? 'You' : trader.address}
                      </div>
                      <div className="text-xs text-gray-400">Level {trader.level}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-blue-400 font-semibold text-sm">
                      {trader.xp} XP
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button className="w-full mt-4 bg-gray-700 hover:bg-gray-600 py-2 px-4 rounded-lg text-sm transition-colors">
              View Full Leaderboard
            </button>
          </div>
        </div>

        {/* Daily Challenges */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-8">
          <h2 className="text-2xl font-semibold mb-6 flex items-center">
            <Target className="w-6 h-6 text-orange-400 mr-2" />
            Daily Challenges
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {challenges.map((challenge) => (
              <div key={challenge.id} className="bg-gray-700 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-lg">{challenge.title}</h3>
                  <span className="text-yellow-400 text-sm font-semibold">+{challenge.reward} XP</span>
                </div>
                
                <p className="text-gray-300 text-sm mb-4">{challenge.desc}</p>
                
                <div className="flex items-center justify-between mb-3">
                  <div className="flex-1 mr-4">
                    <div className="w-full bg-gray-600 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-orange-400 to-red-400 h-2 rounded-full transition-all duration-500" 
                        style={{ 
                          width: `${Math.min((challenge.progress / challenge.target) * 100, 100)}%` 
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-gray-400">
                    {Math.min(challenge.progress, challenge.target)}/{challenge.target}
                  </span>
                </div>

                {challenge.progress >= challenge.target ? (
                  <button className="w-full bg-green-600 hover:bg-green-700 py-2 px-4 rounded text-sm transition-colors">
                    Claim Reward
                  </button>
                ) : (
                  <div className="text-center text-sm text-gray-400">
                    {challenge.target - challenge.progress} more to complete
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Copy Trading Preview */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold flex items-center">
              <Users className="w-6 h-6 text-blue-400 mr-2" />
              Copy Trading
            </h2>
            <span className="text-sm bg-blue-900/30 text-blue-300 px-3 py-1 rounded-full">
              Coming Soon
            </span>
          </div>
          
          <p className="text-gray-400 mb-4">
            Follow successful traders and automatically copy their strategies. Earn XP while learning from the best!
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-700 rounded-lg p-4 opacity-75">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-mono text-sm">0x1234...5678</div>
                  <div className="text-xs text-green-400">ROI: +45.2% | 234 followers</div>
                </div>
                <button className="bg-gray-600 px-3 py-1 rounded text-sm cursor-not-allowed">
                  Follow
                </button>
              </div>
            </div>

            <div className="bg-gray-700 rounded-lg p-4 opacity-75">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-mono text-sm">0x2345...6789</div>
                  <div className="text-xs text-green-400">ROI: +38.7% | 187 followers</div>
                </div>
                <button className="bg-gray-600 px-3 py-1 rounded text-sm cursor-not-allowed">
                  Follow
                </button>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Dashboard;