const { ethers } = require("hardhat");

async function main() {
  const contractAddress = "0xf3a8D3e928b067e2C0Ca7103A67EC0Ca14cEF781";
  
  const [signer] = await ethers.getSigners();
  console.log("Testing with account:", signer.address);
  
  const ContractFactory = await ethers.getContractFactory("BaseTradingArenaV3");
  const contract = ContractFactory.attach(contractAddress);
  
  // Test: Check trader struct (new structure)
  console.log("\nChecking trader struct...");
  const trader = await contract.traders(signer.address);
  console.log("Trader struct:", {
    name: trader.name,
    totalTrades: trader.totalTrades.toString(),
    totalProfit: trader.totalProfit.toString(), 
    xp: trader.xp.toString(),
    level: trader.level.toString(),
    isActive: trader.isActive
  });
  
  if (!trader.isActive) {
    console.log("\nRegistering as trader...");
    try {
      const tx = await contract.registerTrader("TestTrader", "0x0000000000000000000000000000000000000000");
      console.log("Registration tx hash:", tx.hash);
      await tx.wait();
      console.log("Registration successful!");
      
      // Check after registration
      const newTrader = await contract.traders(signer.address);
      console.log("After registration:", {
        name: newTrader.name,
        isActive: newTrader.isActive,
        level: newTrader.level.toString(),
        xp: newTrader.xp.toString()
      });
      
    } catch (error) {
      console.log("Registration failed:", error.message);
      return;
    }
  }
  
  // Test trade
  console.log("\nRecording trade...");
  try {
    const tradeTx = await contract.recordTrade(
      "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", // USDC
      "0x4200000000000000000000000000000000000006", // WETH  
      ethers.parseUnits("100", 6), // 100 USDC
      ethers.parseEther("0.05") // 0.05 ETH (profitable)
    );
    
    console.log("Trade tx hash:", tradeTx.hash);
    await tradeTx.wait();
    console.log("Trade recorded!");
    
    // Check final state
    const finalTrader = await contract.traders(signer.address);
    const tradeCounter = await contract.tradeCounter();
    
    console.log("Final trader stats:", {
      totalTrades: finalTrader.totalTrades.toString(),
      totalProfit: finalTrader.totalProfit.toString(),
      xp: finalTrader.xp.toString(),
      level: finalTrader.level.toString()
    });
    console.log("Platform trades:", tradeCounter.toString());
    
  } catch (error) {
    console.log("Trade failed:", error.message);
  }
}

main().catch(console.error);
