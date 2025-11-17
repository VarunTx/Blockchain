/**
 * Configuration settings for the blockchain node
 */
const config = {
  // HTTP server port (default: 3000)
  httpPort: process.env.HTTP_PORT || 3000,
  
  // WebSocket P2P server port (default: 6000)
  p2pPort: process.env.P2P_PORT || 6000,
  
  // Initial peers to connect to (comma-separated list of ws://host:port)
  initialPeers: process.env.PEERS ? process.env.PEERS.split(',') : [],
  
  // Mining difficulty (number of leading zeros required)
  difficulty: 4,
  
  // Block mining reward (for future use)
  miningReward: 50,
  
  // Block time target (in milliseconds, for future use)
  blockTime: 10000
};

module.exports = config;

