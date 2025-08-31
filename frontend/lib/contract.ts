export const CONTRACT_ADDRESS = "0x371F0d4AcA5e64928b97F2C46663D5e9d5350E67";

export const CONTRACT_ABI = [
 {
   "inputs": [
     {"name": "_name", "type": "string"},
     {"name": "", "type": "address"}
   ],
   "name": "registerTrader",
   "outputs": [],
   "stateMutability": "nonpayable",
   "type": "function"
 },
 {
   "inputs": [{"name": "", "type": "address"}],
   "name": "traders",
   "outputs": [
     {"name": "", "type": "string"},
     {"name": "", "type": "uint256"},
     {"name": "", "type": "uint256"},
     {"name": "", "type": "uint256"},
     {"name": "", "type": "uint256"},
     {"name": "", "type": "bool"}
   ],
   "stateMutability": "view",
   "type": "function"
 }
] as const;

export const BASE_CHAIN_ID = 8453;
