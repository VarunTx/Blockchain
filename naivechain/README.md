# NaiveChain

A simple, clean blockchain implementation in Node.js with P2P networking capabilities.

## Features

- **SHA-256 Hashing**: Secure block hashing using SHA-256
- **Genesis Block**: Automatic creation of the first block
- **Block Validation**: Validates individual blocks and entire chains
- **Chain Replacement**: Automatically replaces chain with longer valid chains
- **REST API**: Express-based API for interacting with the blockchain
- **P2P Networking**: WebSocket-based peer-to-peer networking for chain synchronization

## Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## Installation

1. Navigate to the project directory:
```bash
cd naivechain
```

2. Install dependencies:
```bash
npm install
```

## Configuration

The node can be configured using environment variables:

- `HTTP_PORT`: HTTP server port (default: 3000)
- `P2P_PORT`: WebSocket P2P server port (default: 6000)
- `PEERS`: Comma-separated list of initial peers (format: `ws://host:port,ws://host:port`)

## Running a Single Node

Start a node with default ports:
```bash
npm start
```

Or specify custom ports:
```bash
HTTP_PORT=3001 P2P_PORT=6001 node index.js
```

## Running Multiple Nodes

### Method 1: Using npm scripts

The project includes pre-configured scripts for running multiple nodes:

**Terminal 1 - Node 1:**
```bash
npm run node1
```
This starts a node on HTTP port 3001 and P2P port 6001.

**Terminal 2 - Node 2:**
```bash
npm run node2
```
This starts a node on HTTP port 3002 and P2P port 6002.

**Terminal 3 - Node 3:**
```bash
npm run node3
```
This starts a node on HTTP port 3003 and P2P port 6003.

### Method 2: Manual configuration

**Terminal 1:**
```bash
HTTP_PORT=3001 P2P_PORT=6001 node index.js
```

**Terminal 2:**
```bash
HTTP_PORT=3002 P2P_PORT=6002 node index.js
```

**Terminal 3:**
```bash
HTTP_PORT=3003 P2P_PORT=6003 node index.js
```

## API Endpoints

### GET /
Health check and API information.

**Example:**
```bash
curl http://localhost:3001/
```

### GET /blocks
Get all blocks in the blockchain.

**Example:**
```bash
curl http://localhost:3001/blocks
```

**Response:**
```json
{
  "success": true,
  "chain": [...],
  "length": 1
}
```

### POST /mineBlock
Mine a new block with the provided data.

**Example:**
```bash
curl -X POST http://localhost:3001/mineBlock \
  -H "Content-Type: application/json" \
  -d '{"data": "Hello, Blockchain!"}'
```

**Response:**
```json
{
  "success": true,
  "message": "Block mined successfully",
  "block": {
    "index": 1,
    "previousHash": "...",
    "timestamp": 1234567890,
    "data": "Hello, Blockchain!",
    "nonce": 12345,
    "hash": "..."
  }
}
```

### POST /addPeer
Add a new peer to the network dynamically.

**Example:**
```bash
curl -X POST http://localhost:3002/addPeer \
  -H "Content-Type: application/json" \
  -d '{"peerUrl": "ws://localhost:6001"}'
```

**Response:**
```json
{
  "success": true,
  "message": "Peer ws://localhost:6001 added successfully"
}
```

### GET /peers
Get list of all connected peers.

**Example:**
```bash
curl http://localhost:3001/peers
```

**Response:**
```json
{
  "success": true,
  "peers": [
    {
      "id": 0,
      "readyState": "connected",
      "url": "ws://localhost:6002"
    }
  ],
  "count": 1
}
```

## Usage Examples

### Example 1: Running Two Nodes and Connecting Them

**Terminal 1 - Start Node 1:**
```bash
npm run node1
```

**Terminal 2 - Start Node 2:**
```bash
npm run node2
```

**Terminal 3 - Connect Node 2 to Node 1:**
```bash
curl -X POST http://localhost:3002/addPeer \
  -H "Content-Type: application/json" \
  -d '{"peerUrl": "ws://localhost:6001"}'
```

Now both nodes are connected and will synchronize their chains.

### Example 2: Mining Blocks and Observing Synchronization

1. **Start two connected nodes** (as shown in Example 1)

2. **Mine a block on Node 1:**
```bash
curl -X POST http://localhost:3001/mineBlock \
  -H "Content-Type: application/json" \
  -d '{"data": "Block from Node 1"}'
```

3. **Check blocks on Node 2:**
```bash
curl http://localhost:3002/blocks
```

You should see that Node 2 has automatically received the new block from Node 1!

4. **Mine a block on Node 2:**
```bash
curl -X POST http://localhost:3002/mineBlock \
  -H "Content-Type: application/json" \
  -d '{"data": "Block from Node 2"}'
```

5. **Check blocks on Node 1:**
```bash
curl http://localhost:3001/blocks
```

Both nodes should now have the same chain!

### Example 3: Chain Replacement (Longest Chain Rule)

1. **Start Node 1 and mine 2 blocks:**
```bash
npm run node1
# In another terminal:
curl -X POST http://localhost:3001/mineBlock -H "Content-Type: application/json" -d '{"data": "Block 1"}'
curl -X POST http://localhost:3001/mineBlock -H "Content-Type: application/json" -d '{"data": "Block 2"}'
```

2. **Start Node 2 and connect to Node 1:**
```bash
npm run node2
# In another terminal:
curl -X POST http://localhost:3002/addPeer -H "Content-Type: application/json" -d '{"peerUrl": "ws://localhost:6001"}'
```

3. **Node 2 will automatically receive the longer chain from Node 1**

4. **Verify both nodes have the same chain:**
```bash
curl http://localhost:3001/blocks | jq '.length'
curl http://localhost:3002/blocks | jq '.length'
```

Both should return `3` (genesis + 2 mined blocks).

## How It Works

### Block Structure
Each block contains:
- `index`: Position in the chain
- `previousHash`: Hash of the previous block
- `timestamp`: When the block was created
- `data`: Block data (can be any JSON-serializable data)
- `nonce`: Proof-of-work nonce
- `hash`: SHA-256 hash of the block

### Mining
Blocks are mined using proof-of-work. The difficulty is set to 4, meaning the hash must start with 4 leading zeros. The nonce is incremented until a valid hash is found.

### Chain Validation
- Each block is validated against the previous block
- The entire chain is validated when received from peers
- Only valid chains are accepted

### Chain Replacement
When a peer sends a chain:
1. Check if it's longer than the current chain
2. Validate the entire chain
3. If valid and longer, replace the current chain

### P2P Synchronization
- New blocks are broadcast to all connected peers
- When a peer connects, it receives the full chain
- If a block doesn't connect properly, peers request the full chain

## Troubleshooting

### Port Already in Use
If you get a "port already in use" error, either:
- Stop the process using that port
- Use a different port via environment variables

### Peers Not Connecting
- Ensure the peer's P2P server is running
- Check that the peer URL format is correct: `ws://host:port`
- Verify firewall settings allow WebSocket connections

### Blocks Not Syncing
- Check that peers are connected (use `GET /peers`)
- Verify both nodes are running
- Check console logs for error messages

## Project Structure

```
naivechain/
├── blockchain.js    # Blockchain logic and validation
├── p2p.js          # P2P WebSocket networking
├── httpServer.js   # Express REST API
├── config.js       # Configuration management
├── utils.js        # Utility functions (hashing, mining)
├── index.js        # Main entry point
├── package.json    # Dependencies and scripts
└── README.md       # This file
```

## License

MIT

