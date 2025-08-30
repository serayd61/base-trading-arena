const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying Base Trading Arena to Base Network...");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  
  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  console.log("📄 Deploying BaseTradingArenaV3 contract...");
  
  const BaseTradingArena = await ethers.getContractFactory("BaseTradingArenaV3");
  const tradingArena = await BaseTradingArena.deploy();
  
  console.log("⏳ Waiting for deployment...");
  await tradingArena.waitForDeployment();
  
  const contractAddress = await tradingArena.getAddress();
  console.log("✅ BaseTradingArena deployed to:", contractAddress);
  
  console.log("\n🎉 Deployment completed!");
  console.log("📝 Save this address for frontend:");
  console.log(`CONTRACT_ADDRESS="${contractAddress}"`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
