// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract BaseTradingArenaV3 is Ownable {
    
    struct Trader {
        string name;
        uint256 totalTrades;
        uint256 totalProfit;
        uint256 xp;
        uint256 level;
        bool isActive;
    }

    struct Trade {
        address trader;
        uint256 amountIn;
        uint256 amountOut;
        uint256 timestamp;
        bool isProfit;
    }

    mapping(address => Trader) public traders;
    mapping(uint256 => Trade) public trades;
    
    address[] public activeTraders;
    uint256 public tradeCounter;

    event TraderRegistered(address indexed trader, string name);
    event TradeExecuted(address indexed trader, uint256 tradeId);

    constructor() Ownable() {}

    function registerTrader(string memory _name, address) external {
        require(!traders[msg.sender].isActive, "Already registered");
        require(bytes(_name).length > 0, "Name required");

        traders[msg.sender] = Trader({
            name: _name,
            totalTrades: 0,
            totalProfit: 0,
            xp: 0,
            level: 1,
            isActive: true
        });

        activeTraders.push(msg.sender);
        emit TraderRegistered(msg.sender, _name);
    }

    function recordTrade(
        address,
        address,
        uint256 amountIn,
        uint256 amountOut
    ) external {
        require(traders[msg.sender].isActive, "Not registered");
        
        tradeCounter++;
        
        bool isProfit = amountOut > amountIn;
        
        trades[tradeCounter] = Trade({
            trader: msg.sender,
            amountIn: amountIn,
            amountOut: amountOut,
            timestamp: block.timestamp,
            isProfit: isProfit
        });

        // Simple XP calculation
        uint256 xpGain = 25;
        if (isProfit) {
            xpGain = 50;
        }

        // Direct update
        traders[msg.sender].totalTrades++;
        traders[msg.sender].xp += xpGain;
        
        if (isProfit) {
            traders[msg.sender].totalProfit += (amountOut - amountIn);
        }
        
        // Level up every 100 XP
        traders[msg.sender].level = (traders[msg.sender].xp / 100) + 1;

        emit TradeExecuted(msg.sender, tradeCounter);
    }

    function getActiveTraderCount() external view returns (uint256) {
        return activeTraders.length;
    }
}
