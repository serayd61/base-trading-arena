const { ethers } = require("hardhat");

async function main() {
  const contractAddress = "0x60a049dfbAF381480D969a0B1c4Ee67b57Dd5Bfe";
  const txHash = "0xe2fcdf62dba651b17bec76255f87c255e3d99b10b3232d56e98c537b3b3d16c3";
  
  const [signer] = await ethers.getSigners();
  const contract = await ethers.getContractAt("BaseTradingArenaV3", contractAddress);
  
  // Get transaction receipt
  console.log("📋 Checking transaction details...");
  const receipt = await signer.provider.getTransactionReceipt(txHash);
  console.log("Transaction status:", receipt.status); // 1 = success, 0 = failed
  console.log("Gas used:", receipt.gasUsed.toString());
  console.log("Logs count:", receipt.logs.length);
  
  // Parse events
  console.log("\n📡 Events emitted:");
  receipt.logs.forEach((log, index) => {
    try {
      const parsed = contract.interface.parseLog(log);
      console.log(`Event ${index}:`, parsed.name);
      console.log("Args:", parsed.args);
    } catch (e) {
      console.log(`Event ${index}: Could not parse`);
    }
  });
  
  // Check current state
  console.log("\n📊 Current contract state:");
  const tradeCounter = await contract.tradeCounter();
  console.log("Trade counter:", tradeCounter.toString());
  
  if (tradeCounter > 0) {
    const latestTrade = await contract.trades(tradeCounter);
    console.log("Latest trade:", {
      trader: latestTrade.trader,
      amountIn: latestTrade.amountIn.toString(),
      amountOut: latestTrade.amountOut.toString(),
      isProfit: latestTrade.isProfit
    });
  }
  
  // Check trader mapping
  const trader = await contract.traders(signer.address);
  console.log("Trader from mapping:", {
    totalTrades: trader.totalTrades.toString(),
    totalProfit: trader.totalProfit.toString(),
    xp: trader.xp.toString(),
    level: trader.level.toString()
  });
}

main().catch(console.error);
