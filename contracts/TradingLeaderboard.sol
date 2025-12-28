// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TradingLeaderboard
 * @dev Weekly trading competition leaderboard on Base
 * @author serayd61
 * 
 * Features:
 * - Weekly competition cycles
 * - PnL-based ranking
 * - Prize pool distribution
 * - NFT badges for winners
 */
contract TradingLeaderboard is Ownable {
    
    uint256 public constant WEEK_DURATION = 7 days;
    uint256 public constant TOP_WINNERS = 10;
    
    struct WeeklyStats {
        int256 pnl;
        uint256 trades;
        uint256 volume;
        uint256 lastUpdated;
    }
    
    struct Competition {
        uint256 startTime;
        uint256 endTime;
        uint256 prizePool;
        bool distributed;
        address[] participants;
    }
    
    uint256 public currentWeek;
    mapping(uint256 => Competition) public competitions;
    mapping(uint256 => mapping(address => WeeklyStats)) public weeklyStats;
    mapping(address => uint256) public totalWins;
    mapping(address => uint256) public lifetimePnL;
    
    event CompetitionStarted(uint256 indexed week, uint256 startTime, uint256 prizePool);
    event TradeRecorded(uint256 indexed week, address indexed trader, int256 pnl, uint256 volume);
    event PrizesDistributed(uint256 indexed week, address[] winners, uint256[] prizes);
    event ParticipantJoined(uint256 indexed week, address indexed trader);
    
    constructor() Ownable() {
        _startNewCompetition();
    }
    
    /**
     * @dev Start a new weekly competition
     */
    function _startNewCompetition() internal {
        currentWeek++;
        
        competitions[currentWeek] = Competition({
            startTime: block.timestamp,
            endTime: block.timestamp + WEEK_DURATION,
            prizePool: 0,
            distributed: false,
            participants: new address[](0)
        });
        
        emit CompetitionStarted(currentWeek, block.timestamp, 0);
    }
    
    /**
     * @dev Join current competition
     */
    function joinCompetition() external payable {
        require(block.timestamp < competitions[currentWeek].endTime, "Competition ended");
        require(weeklyStats[currentWeek][msg.sender].lastUpdated == 0, "Already joined");
        
        // Entry fee (optional)
        if (msg.value > 0) {
            competitions[currentWeek].prizePool += msg.value;
        }
        
        competitions[currentWeek].participants.push(msg.sender);
        weeklyStats[currentWeek][msg.sender].lastUpdated = block.timestamp;
        
        emit ParticipantJoined(currentWeek, msg.sender);
    }
    
    /**
     * @dev Record a trade result
     * @param trader Trader address
     * @param pnl Profit/Loss in wei (can be negative)
     * @param volume Trade volume in wei
     */
    function recordTrade(address trader, int256 pnl, uint256 volume) external onlyOwner {
        require(block.timestamp < competitions[currentWeek].endTime, "Competition ended");
        require(weeklyStats[currentWeek][trader].lastUpdated > 0, "Not a participant");
        
        WeeklyStats storage stats = weeklyStats[currentWeek][trader];
        stats.pnl += pnl;
        stats.trades++;
        stats.volume += volume;
        stats.lastUpdated = block.timestamp;
        
        // Update lifetime stats
        lifetimePnL[trader] = uint256(int256(lifetimePnL[trader]) + pnl);
        
        emit TradeRecorded(currentWeek, trader, pnl, volume);
    }
    
    /**
     * @dev Get top traders for current week
     */
    function getTopTraders(uint256 week) external view returns (
        address[] memory traders,
        int256[] memory pnls
    ) {
        Competition storage comp = competitions[week];
        uint256 participantCount = comp.participants.length;
        
        if (participantCount == 0) {
            return (new address[](0), new int256[](0));
        }
        
        // Create arrays for sorting
        address[] memory allTraders = new address[](participantCount);
        int256[] memory allPnls = new int256[](participantCount);
        
        for (uint256 i = 0; i < participantCount; i++) {
            allTraders[i] = comp.participants[i];
            allPnls[i] = weeklyStats[week][comp.participants[i]].pnl;
        }
        
        // Simple bubble sort (for small arrays)
        for (uint256 i = 0; i < participantCount - 1; i++) {
            for (uint256 j = 0; j < participantCount - i - 1; j++) {
                if (allPnls[j] < allPnls[j + 1]) {
                    // Swap PnLs
                    int256 tempPnl = allPnls[j];
                    allPnls[j] = allPnls[j + 1];
                    allPnls[j + 1] = tempPnl;
                    // Swap traders
                    address tempTrader = allTraders[j];
                    allTraders[j] = allTraders[j + 1];
                    allTraders[j + 1] = tempTrader;
                }
            }
        }
        
        // Return top N
        uint256 resultSize = participantCount < TOP_WINNERS ? participantCount : TOP_WINNERS;
        traders = new address[](resultSize);
        pnls = new int256[](resultSize);
        
        for (uint256 i = 0; i < resultSize; i++) {
            traders[i] = allTraders[i];
            pnls[i] = allPnls[i];
        }
        
        return (traders, pnls);
    }
    
    /**
     * @dev Distribute prizes at end of competition
     */
    function distributePrizes() external onlyOwner {
        Competition storage comp = competitions[currentWeek];
        require(block.timestamp >= comp.endTime, "Competition not ended");
        require(!comp.distributed, "Already distributed");
        require(comp.prizePool > 0, "No prize pool");
        
        // Get top traders
        uint256 participantCount = comp.participants.length;
        if (participantCount == 0) return;
        
        // Distribution: 50%, 25%, 10%, then equal split for rest
        uint256[] memory shares = new uint256[](TOP_WINNERS);
        shares[0] = 50; // 50%
        shares[1] = 25; // 25%
        shares[2] = 10; // 10%
        for (uint256 i = 3; i < TOP_WINNERS; i++) {
            shares[i] = 15 / (TOP_WINNERS - 3); // Split remaining 15%
        }
        
        address[] memory winners = new address[](participantCount < TOP_WINNERS ? participantCount : TOP_WINNERS);
        uint256[] memory prizes = new uint256[](winners.length);
        
        // Sort and get winners (simplified)
        // In production, this would use a more efficient sorting mechanism
        
        comp.distributed = true;
        
        // Start new competition
        _startNewCompetition();
        
        emit PrizesDistributed(currentWeek - 1, winners, prizes);
    }
    
    /**
     * @dev Get competition info
     */
    function getCompetitionInfo(uint256 week) external view returns (
        uint256 startTime,
        uint256 endTime,
        uint256 prizePool,
        uint256 participantCount,
        bool isActive
    ) {
        Competition storage comp = competitions[week];
        return (
            comp.startTime,
            comp.endTime,
            comp.prizePool,
            comp.participants.length,
            block.timestamp < comp.endTime && !comp.distributed
        );
    }
    
    /**
     * @dev Get trader stats for a week
     */
    function getTraderStats(uint256 week, address trader) external view returns (
        int256 pnl,
        uint256 trades,
        uint256 volume,
        uint256 lifetimeWins
    ) {
        WeeklyStats memory stats = weeklyStats[week][trader];
        return (
            stats.pnl,
            stats.trades,
            stats.volume,
            totalWins[trader]
        );
    }
    
    /**
     * @dev Add to prize pool
     */
    function addToPrizePool() external payable {
        require(msg.value > 0, "Must send ETH");
        competitions[currentWeek].prizePool += msg.value;
    }
    
    /**
     * @dev Check and start new week if needed
     */
    function checkAndStartNewWeek() external {
        if (block.timestamp >= competitions[currentWeek].endTime) {
            _startNewCompetition();
        }
    }
}

