const { ethers } = require("hardhat");

async function main() {
  const regTx = "0x6687e4be1830bdb44e9572710f1908789113bdb6e2173c1aca2401cef1b30659";
  const tradeTx = "0xbd96be8bb240eb7d37c1fe8bbd6bc04ea79f639cc0c50eb3519405b2e2addf80";
  
  const [signer] = await ethers.getSigners();
  
  console.log("Checking registration transaction...");
  const regReceipt = await signer.provider.getTransactionReceipt(regTx);
  console.log("Registration status:", regReceipt.status);
  console.log("Gas used:", regReceipt.gasUsed.toString());
  
  console.log("\nChecking trade transaction...");
  const tradeReceipt = await signer.provider.getTransactionReceipt(tradeTx);
  console.log("Trade status:", tradeReceipt.status);
  console.log("Gas used:", tradeReceipt.gasUsed.toString());
}

main().catch(console.error);
