const express = require('express');
const bodyParser = require('body-parser');
const config = require('./config');

/**
 * HTTP Server class for REST API
 */
class HTTPServer {
  constructor(blockchain, p2pServer) {
    this.blockchain = blockchain;
    this.p2pServer = p2pServer;
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
  }

  /**
   * Sets up Express middleware
   */
  setupMiddleware() {
    this.app.use(bodyParser.json());
    this.app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });
  }

  /**
   * Sets up API routes
   */
  setupRoutes() {
    // GET /blocks - Get all blocks in the chain
    this.app.get('/blocks', (req, res) => {
      try {
        const chain = this.blockchain.getChain();
        res.json({
          success: true,
          chain: chain,
          length: chain.length
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // POST /mineBlock - Mine a new block with data
    this.app.post('/mineBlock', (req, res) => {
      try {
        const { data } = req.body;
        
        if (!data) {
          return res.status(400).json({
            success: false,
            error: 'Data field is required'
          });
        }

        console.log(`Mining new block with data: ${JSON.stringify(data)}`);
        const newBlock = this.blockchain.minePendingData(data);
        
        // Broadcast new block to peers
        this.p2pServer.broadcastBlock(newBlock);
        
        res.json({
          success: true,
          message: 'Block mined successfully',
          block: newBlock
        });
      } catch (error) {
        console.error('Error mining block:', error);
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // POST /addPeer - Add a new peer to the network
    this.app.post('/addPeer', (req, res) => {
      try {
        const { peerUrl } = req.body;
        
        if (!peerUrl) {
          return res.status(400).json({
            success: false,
            error: 'peerUrl field is required (format: ws://host:port)'
          });
        }

        // Validate URL format
        if (!peerUrl.startsWith('ws://') && !peerUrl.startsWith('wss://')) {
          return res.status(400).json({
            success: false,
            error: 'Invalid peer URL format. Must start with ws:// or wss://'
          });
        }

        const added = this.p2pServer.addPeer(peerUrl);
        
        if (added) {
          res.json({
            success: true,
            message: `Peer ${peerUrl} added successfully`
          });
        } else {
          res.status(400).json({
            success: false,
            error: `Failed to add peer ${peerUrl} (may already be connected)`
          });
        }
      } catch (error) {
        console.error('Error adding peer:', error);
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // GET /peers - Get list of connected peers
    this.app.get('/peers', (req, res) => {
      try {
        const peers = this.p2pServer.getPeers();
        res.json({
          success: true,
          peers: peers,
          count: peers.length
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          error: error.message
        });
      }
    });

    // GET / - Health check and info endpoint
    this.app.get('/', (req, res) => {
      res.json({
        success: true,
        name: 'NaiveChain',
        version: '1.0.0',
        chainLength: this.blockchain.getChainLength(),
        httpPort: config.httpPort,
        p2pPort: config.p2pPort,
        endpoints: {
          'GET /blocks': 'Get all blocks in the chain',
          'POST /mineBlock': 'Mine a new block (requires data in body)',
          'POST /addPeer': 'Add a new peer (requires peerUrl in body)',
          'GET /peers': 'Get list of connected peers'
        }
      });
    });

    // Error handling middleware
    this.app.use((err, req, res, next) => {
      console.error('Unhandled error:', err);
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      });
    });
  }

  /**
   * Starts the HTTP server
   */
  listen() {
    this.app.listen(config.httpPort, () => {
      console.log(`HTTP Server listening on port ${config.httpPort}`);
      console.log(`API available at http://localhost:${config.httpPort}`);
    });
  }
}

module.exports = HTTPServer;

