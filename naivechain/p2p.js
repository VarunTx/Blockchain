const WebSocket = require('ws');
const config = require('./config');

/**
 * P2P server class for WebSocket networking
 */
class P2PServer {
  constructor(blockchain) {
    this.blockchain = blockchain;
    this.sockets = [];
    this.server = null;
  }

  /**
   * Starts the P2P WebSocket server
   */
  listen() {
    this.server = new WebSocket.Server({ port: config.p2pPort });
    
    this.server.on('connection', (ws, req) => {
      this.connectSocket(ws);
    });

    console.log(`P2P Server listening on port ${config.p2pPort}`);
    
    // Connect to initial peers
    this.connectToPeers(config.initialPeers);
  }

  /**
   * Connects to a peer WebSocket server
   * @param {Array} peers - Array of peer URLs (ws://host:port)
   */
  connectToPeers(peers) {
    peers.forEach(peer => {
      const ws = new WebSocket(peer);
      
      ws.on('open', () => {
        console.log(`Connected to peer: ${peer}`);
        this.connectSocket(ws);
        // Request full chain from peer
        this.sendChain(ws);
      });

      ws.on('error', (error) => {
        console.error(`Error connecting to peer ${peer}:`, error.message);
      });
    });
  }

  /**
   * Handles a new socket connection
   * @param {WebSocket} ws - WebSocket connection
   */
  connectSocket(ws) {
    this.sockets.push(ws);
    console.log(`New peer connected. Total peers: ${this.sockets.length}`);

    // Set up message handler
    this.messageHandler(ws);

    // Send current chain to new peer
    this.sendChain(ws);

    // Handle connection close
    ws.on('close', () => {
      this.sockets = this.sockets.filter(socket => socket !== ws);
      console.log(`Peer disconnected. Total peers: ${this.sockets.length}`);
    });

    // Handle errors
    ws.on('error', (error) => {
      console.error('WebSocket error:', error.message);
      this.sockets = this.sockets.filter(socket => socket !== ws);
    });
  }

  /**
   * Handles incoming messages from peers
   * @param {WebSocket} ws - WebSocket connection
   */
  messageHandler(ws) {
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        switch (data.type) {
          case 'CHAIN':
            this.handleReceivedChain(data.chain);
            break;
          case 'BLOCK':
            this.handleReceivedBlock(data.block);
            break;
          default:
            console.log('Unknown message type:', data.type);
        }
      } catch (error) {
        console.error('Error parsing message:', error.message);
      }
    });
  }

  /**
   * Handles a received blockchain
   * @param {Array} chain - Received blockchain
   */
  handleReceivedChain(chain) {
    const replaced = this.blockchain.replaceChain(chain);
    if (replaced) {
      console.log('Chain replaced with longer valid chain');
      this.broadcastChain();
    }
  }

  /**
   * Handles a received new block
   * @param {Object} block - Received block
   */
  handleReceivedBlock(block) {
    try {
      const latestBlock = this.blockchain.getLatestBlock();
      
      // Check if block is valid and comes after latest block
      if (block.previousHash === latestBlock.hash && 
          block.index === latestBlock.index + 1) {
        this.blockchain.addBlock(block);
        console.log('New block received and added to chain');
        // Broadcast to other peers
        this.broadcastBlock(block);
      } else {
        // If block doesn't connect, request full chain
        console.log('Received block does not connect. Requesting full chain.');
        this.broadcastChain();
      }
    } catch (error) {
      console.error('Error handling received block:', error.message);
      // Request full chain on error
      this.broadcastChain();
    }
  }

  /**
   * Sends the current blockchain to a peer
   * @param {WebSocket} ws - WebSocket connection
   */
  sendChain(ws) {
    const message = JSON.stringify({
      type: 'CHAIN',
      chain: this.blockchain.getChain()
    });
    ws.send(message);
  }

  /**
   * Broadcasts the current blockchain to all peers
   */
  broadcastChain() {
    const message = JSON.stringify({
      type: 'CHAIN',
      chain: this.blockchain.getChain()
    });
    this.sockets.forEach(socket => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(message);
      }
    });
  }

  /**
   * Broadcasts a new block to all peers
   * @param {Object} block - Block to broadcast
   */
  broadcastBlock(block) {
    const message = JSON.stringify({
      type: 'BLOCK',
      block: block
    });
    this.sockets.forEach(socket => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(message);
      }
    });
  }

  /**
   * Gets the list of connected peers
   * @returns {Array} Array of peer information
   */
  getPeers() {
    return this.sockets.map((socket, index) => {
      return {
        id: index,
        readyState: socket.readyState === WebSocket.OPEN ? 'connected' : 'disconnected',
        url: socket.url || 'unknown'
      };
    });
  }

  /**
   * Adds a new peer dynamically
   * @param {string} peerUrl - WebSocket URL of the peer (ws://host:port)
   */
  addPeer(peerUrl) {
    // Check if already connected
    const alreadyConnected = this.sockets.some(socket => 
      socket.url === peerUrl || socket._url === peerUrl
    );

    if (alreadyConnected) {
      console.log(`Already connected to peer: ${peerUrl}`);
      return false;
    }

    // Connect to new peer
    this.connectToPeers([peerUrl]);
    return true;
  }
}

module.exports = P2PServer;

