const crypto = require('crypto');

/**
 * Creates a SHA-256 hash of the input data
 * @param {string} data - Data to hash
 * @returns {string} Hexadecimal hash string
 */
function calculateHash(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Creates a hash for a block
 * @param {Object} block - Block object
 * @returns {string} Block hash
 */
function calculateBlockHash(block) {
  const blockString = JSON.stringify({
    index: block.index,
    previousHash: block.previousHash,
    timestamp: block.timestamp,
    data: block.data,
    nonce: block.nonce
  });
  return calculateHash(blockString);
}

/**
 * Validates if a hash matches the difficulty (proof of work)
 * @param {string} hash - Hash to validate
 * @param {number} difficulty - Number of leading zeros required
 * @returns {boolean} True if hash is valid
 */
function isValidHashDifficulty(hash, difficulty) {
  const prefix = '0'.repeat(difficulty);
  return hash.startsWith(prefix);
}

/**
 * Mines a block by finding a nonce that produces a valid hash
 * @param {Object} block - Block to mine
 * @param {number} difficulty - Mining difficulty
 * @returns {Object} Mined block with valid nonce and hash
 */
function mineBlock(block, difficulty) {
  let nonce = 0;
  let hash = '';
  
  while (true) {
    block.nonce = nonce;
    hash = calculateBlockHash(block);
    
    if (isValidHashDifficulty(hash, difficulty)) {
      block.hash = hash;
      return block;
    }
    
    nonce++;
  }
}

module.exports = {
  calculateHash,
  calculateBlockHash,
  isValidHashDifficulty,
  mineBlock
};

