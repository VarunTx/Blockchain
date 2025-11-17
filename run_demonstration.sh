#!/bin/bash

# NaiveChain Demonstration Script
# This script helps you capture evidence for your assignment

echo "╔════════════════════════════════════════════════════════════╗"
echo "║     NaiveChain - Assignment Demonstration Script          ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Create evidence directory
mkdir -p evidence/execution
mkdir -p evidence/logs

cd naivechain

echo "Step 1: Checking Prerequisites..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
node --version > ../evidence/logs/node_version.txt 2>&1
npm --version >> ../evidence/logs/node_version.txt 2>&1
cat ../evidence/logs/node_version.txt
echo ""

echo "Step 2: Installing Dependencies..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
npm install > ../evidence/logs/npm_install.log 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Installation failed. Check evidence/logs/npm_install.log"
    exit 1
fi
echo ""

echo "Step 3: Starting Node 1 (Background)..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
HTTP_PORT=3001 P2P_PORT=6001 node index.js > ../evidence/logs/node1.log 2>&1 &
NODE1_PID=$!
echo "Node 1 started (PID: $NODE1_PID)"
echo "📝 Logs saved to: evidence/logs/node1.log"
sleep 3
echo ""

echo "Step 4: Testing Node 1 API..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Health Check:"
curl -s http://localhost:3001/ | python3 -m json.tool > ../evidence/logs/api_health.json 2>&1
cat ../evidence/logs/api_health.json | head -10
echo ""

echo "Getting initial blockchain:"
curl -s http://localhost:3001/blocks | python3 -m json.tool > ../evidence/logs/api_blocks_initial.json 2>&1
cat ../evidence/logs/api_blocks_initial.json | grep -E "(length|index)" | head -3
echo ""

echo "Step 5: Mining First Block..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s -X POST http://localhost:3001/mineBlock \
  -H "Content-Type: application/json" \
  -d '{"data": "Demonstration Block 1"}' | python3 -m json.tool > ../evidence/logs/api_mine_block1.json 2>&1

echo "Mined Block Details:"
cat ../evidence/logs/api_mine_block1.json | grep -E "(success|index|data|hash)" | head -5
echo ""

echo "Step 6: Starting Node 2 (Background)..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
HTTP_PORT=3002 P2P_PORT=6002 node index.js > ../evidence/logs/node2.log 2>&1 &
NODE2_PID=$!
echo "Node 2 started (PID: $NODE2_PID)"
echo "📝 Logs saved to: evidence/logs/node2.log"
sleep 3
echo ""

echo "Step 7: Connecting Node 2 to Node 1..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s -X POST http://localhost:3002/addPeer \
  -H "Content-Type: application/json" \
  -d '{"peerUrl": "ws://localhost:6001"}' | python3 -m json.tool > ../evidence/logs/api_add_peer.json 2>&1
cat ../evidence/logs/api_add_peer.json
echo ""

sleep 2

echo "Step 8: Checking Peer Connections..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Node 1 Peers:"
curl -s http://localhost:3001/peers | python3 -m json.tool > ../evidence/logs/api_peers_node1.json 2>&1
cat ../evidence/logs/api_peers_node1.json | grep -E "(count|readyState)"
echo ""

echo "Node 2 Peers:"
curl -s http://localhost:3002/peers | python3 -m json.tool > ../evidence/logs/api_peers_node2.json 2>&1
cat ../evidence/logs/api_peers_node2.json | grep -E "(count|readyState)"
echo ""

echo "Step 9: Verifying Chain Synchronization..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
sleep 2
echo "Node 1 Chain Length:"
curl -s http://localhost:3001/blocks | python3 -m json.tool | grep '"length"' > ../evidence/logs/chain_lengths.txt
echo "Node 2 Chain Length:"
curl -s http://localhost:3002/blocks | python3 -m json.tool | grep '"length"' >> ../evidence/logs/chain_lengths.txt
cat ../evidence/logs/chain_lengths.txt
echo ""

echo "Step 10: Mining Block on Node 2..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s -X POST http://localhost:3002/mineBlock \
  -H "Content-Type: application/json" \
  -d '{"data": "Demonstration Block 2"}' | python3 -m json.tool > ../evidence/logs/api_mine_block2.json 2>&1

echo "Mined Block Details:"
cat ../evidence/logs/api_mine_block2.json | grep -E "(success|index|data|hash)" | head -5
echo ""

sleep 2

echo "Step 11: Final Synchronization Check..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Node 1 Chain Length:"
curl -s http://localhost:3001/blocks | python3 -m json.tool | grep '"length"'
echo "Node 2 Chain Length:"
curl -s http://localhost:3002/blocks | python3 -m json.tool | grep '"length"'
echo ""

echo "Step 12: Getting Final Blockchain State..."
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s http://localhost:3001/blocks | python3 -m json.tool > ../evidence/logs/final_blockchain_node1.json 2>&1
curl -s http://localhost:3002/blocks | python3 -m json.tool > ../evidence/logs/final_blockchain_node2.json 2>&1

echo "Final Blockchain Summary:"
echo "Node 1 blocks:"
cat ../evidence/logs/final_blockchain_node1.json | grep -E '"index"|"data"' | head -8
echo ""
echo "Node 2 blocks:"
cat ../evidence/logs/final_blockchain_node2.json | grep -E '"index"|"data"' | head -8
echo ""

echo "╔════════════════════════════════════════════════════════════╗"
echo "║              Demonstration Complete!                       ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "📊 Evidence Captured:"
echo "  ✅ Node.js version information"
echo "  ✅ Installation logs"
echo "  ✅ Node 1 and Node 2 execution logs"
echo "  ✅ API test results (JSON files)"
echo "  ✅ Blockchain state snapshots"
echo "  ✅ Chain synchronization verification"
echo ""
echo "📁 All evidence saved to: evidence/logs/"
echo ""
echo "🖥️  Nodes Running:"
echo "  Node 1: http://localhost:3001 (PID: $NODE1_PID)"
echo "  Node 2: http://localhost:3002 (PID: $NODE2_PID)"
echo ""
echo "🛑 To stop nodes, run:"
echo "  kill $NODE1_PID $NODE2_PID"
echo ""
echo "📸 Next Steps:"
echo "  1. Take screenshots of the running terminals"
echo "  2. Review evidence in evidence/logs/"
echo "  3. Test API endpoints manually for additional screenshots"
echo "  4. Follow DEMONSTRATION_GUIDE.md for complete submission"
echo ""

