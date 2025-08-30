const { ethers } = require("hardhat");

async function main() {
  const contractAddress = "0x371F0d4AcA5e64928b97F2C46663D5e9d5350E67";
  
  const [signer] = await ethers.getSigners();
  const contract = await ethers.getContractAt("BaseTradingArenaV3", contractAddress);
  
  console.log("📊 Debugging contract state...");
  
  // Check trade counter
  const tradeCounter = await contract.tradeCounter();
  console.log("Trade counter:", tradeCounter.toString());
  
  // Check latest trade if any
  if (tradeCounter > 0) {
    console.log("\n📋 Latest trade details:");
    const latestTrade = await contract.trades(tradeCounter);
    console.log("Latest trade:", {
      trader: latestTrade.trader,
      tokenIn: latestTrade.tokenIn,
      tokenOut: latestTrade.tokenOut,
      amountIn: latestTrade.amountIn.toString(),
      amountOut: latestTrade.amountOut.toString(),
      timestamp: new Date(Number(latestTrade.timestamp) * 1000).toLocaleString(),
      isProfit: latestTrade.isProfit
    });
  }
  
  // Check trader again
  const trader = await contract.traders(signer.address);
  console.log("\n👤 Current trader state:", {
    name: trader.name,
    totalProfit: trader.totalProfit.toString(),
    totalTrades: trader.totalTrades.toString(),
    level: trader.level.toString(),
    xp: trader.xp.toString(),
    isActive: trader.isActive
  });
  
  // Try another test trade to see what happens
  console.log("\n💹 Recording another test trade...");
  try {
    const tradeTx = await contract.recordTrade(
      "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", // USDC
      "0x4200000000000000000000000000000000000006", // WETH  
      ethers.parseUnits("50", 6), // 50 USDC
      ethers.parseEther("0.025") // 0.025 ETH (profitable)
    );
    
    console.log("Trade tx hash:", tradeTx.hash);
    const receipt = await tradeTx.wait();
    console.log("Gas used:", receipt.gasUsed.toString());
    
    // Check events
    console.log("\n📡 Events emitted:");
    receipt.logs.forEach((log, index) => {
      try {
        const parsed = contract.interface.parseLog(log);
        console.log(`Event ${index}:`, parsed.name, parsed.args);
      } catch (e) {
        console.log(`Event ${index}: Could not parse`);
      }
    });
    
    // Check updated state
    const updatedTrader = await contract.traders(signer.address);
    const newTradeCounter = await contract.tradeCounter();
    
    console.log("\n📊 After second trade:");
    console.log("Trade counter:", newTradeCounter.toString());
    console.log("Trader stats:", {
      totalTrades: updatedTrader.totalTrades.toString(),
      level: updatedTrader.level.toString(),
      xp: updatedTrader.xp.toString(),
      totalProfit: updatedTrader.totalProfit.toString()
    });
    
  } catch (error) {
    console.log("❌ Trade failed:", error.message);
  }
}

main().catch(console.error);
