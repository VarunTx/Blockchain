const { calculateBlockHash, mineBlock } = require('./utils');
const config = require('./config');

/**
 * Blockchain class that manages the chain of blocks
 */
class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.pendingData = [];
  }

  /**
   * Creates the genesis block (first block in the chain)
   * @returns {Object} Genesis block
   */
  createGenesisBlock() {
    const genesisBlock = {
      index: 0,
      previousHash: '0',
      timestamp: Date.now(),
      data: 'Genesis Block',
      nonce: 0
    };
    genesisBlock.hash = calculateBlockHash(genesisBlock);
    return genesisBlock;
  }

  /**
   * Gets the latest block in the chain
   * @returns {Object} Latest block
   */
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  /**
   * Adds a new block to the chain
   * @param {Object} block - Block to add
   * @returns {Object} Added block
   */
  addBlock(block) {
    // Validate the block before adding
    if (!this.isValidBlock(block, this.getLatestBlock())) {
      throw new Error('Invalid block');
    }
    
    this.chain.push(block);
    return block;
  }

  /**
   * Mines a new block with pending data
   * @param {*} data - Data to include in the block
   * @returns {Object} Mined block
   */
  minePendingData(data) {
    const latestBlock = this.getLatestBlock();
    const newBlock = {
      index: latestBlock.index + 1,
      previousHash: latestBlock.hash,
      timestamp: Date.now(),
      data: data,
      nonce: 0
    };

    // Mine the block (find valid nonce)
    const minedBlock = mineBlock(newBlock, config.difficulty);
    
    // Add to chain
    this.addBlock(minedBlock);
    
    // Clear pending data
    this.pendingData = [];
    
    return minedBlock;
  }

  /**
   * Validates a single block
   * @param {Object} block - Block to validate
   * @param {Object} previousBlock - Previous block in the chain
   * @returns {boolean} True if block is valid
   */
  isValidBlock(block, previousBlock) {
    // Check block structure
    if (!block.index || !block.previousHash || !block.timestamp || !block.hash) {
      console.error('Block missing required fields');
      return false;
    }

    // Check index
    if (previousBlock.index + 1 !== block.index) {
      console.error('Invalid block index');
      return false;
    }

    // Check previous hash
    if (previousBlock.hash !== block.previousHash) {
      console.error('Invalid previous hash');
      return false;
    }

    // Verify block hash
    const calculatedHash = calculateBlockHash(block);
    if (calculatedHash !== block.hash) {
      console.error('Invalid block hash');
      return false;
    }

    return true;
  }

  /**
   * Validates the entire blockchain
   * @returns {boolean} True if chain is valid
   */
  isValidChain(chain) {
    // Check genesis block
    const genesisBlock = chain[0];
    if (genesisBlock.index !== 0 || 
        genesisBlock.previousHash !== '0' ||
        !genesisBlock.hash) {
      console.error('Invalid genesis block');
      return false;
    }

    // Validate each block in sequence
    for (let i = 1; i < chain.length; i++) {
      const currentBlock = chain[i];
      const previousBlock = chain[i - 1];

      if (!this.isValidBlock(currentBlock, previousBlock)) {
        console.error(`Invalid block at index ${i}`);
        return false;
      }
    }

    return true;
  }

  /**
   * Replaces the current chain with a new one if it's valid and longer
   * @param {Array} newChain - New chain to potentially replace current chain
   * @returns {boolean} True if chain was replaced
   */
  replaceChain(newChain) {
    // Check if new chain is longer
    if (newChain.length <= this.chain.length) {
      console.log('Received chain is not longer than current chain. Ignoring.');
      return false;
    }

    // Validate the new chain
    if (!this.isValidChain(newChain)) {
      console.error('Received chain is invalid. Ignoring.');
      return false;
    }

    // Replace the chain
    console.log('Replacing current chain with new chain');
    this.chain = newChain;
    return true;
  }

  /**
   * Gets the entire blockchain
   * @returns {Array} Array of blocks
   */
  getChain() {
    return this.chain;
  }

  /**
   * Gets the length of the chain
   * @returns {number} Chain length
   */
  getChainLength() {
    return this.chain.length;
  }
}

module.exports = Blockchain;

