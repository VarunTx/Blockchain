const Blockchain = require('./blockchain');
const P2PServer = require('./p2p');
const HTTPServer = require('./httpServer');
const config = require('./config');

/**
 * Main entry point for NaiveChain node
 */
function main() {
  console.log('='.repeat(50));
  console.log('NaiveChain Node Starting...');
  console.log('='.repeat(50));
  console.log(`HTTP Port: ${config.httpPort}`);
  console.log(`P2P Port: ${config.p2pPort}`);
  console.log(`Initial Peers: ${config.initialPeers.length > 0 ? config.initialPeers.join(', ') : 'None'}`);
  console.log('='.repeat(50));

  // Initialize blockchain
  const blockchain = new Blockchain();
  console.log('Blockchain initialized with genesis block');

  // Initialize P2P server
  const p2pServer = new P2PServer(blockchain);
  p2pServer.listen();

  // Initialize HTTP server
  const httpServer = new HTTPServer(blockchain, p2pServer);
  httpServer.listen();

  // Display initial chain info
  console.log('\nInitial Chain Status:');
  console.log(`Chain length: ${blockchain.getChainLength()}`);
  console.log(`Latest block hash: ${blockchain.getLatestBlock().hash}`);
  console.log('\nNode is ready!');
  console.log('Use the API endpoints to interact with the blockchain.\n');
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the node
main();

