import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLOCKCHAIN_FILE = path.join(__dirname, '../data/blockchain.json');

// Load blockchain from file
let blockchainRecords = [];
try {
  if (fs.existsSync(BLOCKCHAIN_FILE)) {
    const data = fs.readFileSync(BLOCKCHAIN_FILE, 'utf8');
    blockchainRecords = JSON.parse(data);
    console.log(`📦 Loaded ${blockchainRecords.length} blockchain records from storage`);
  }
} catch (error) {
  console.error('Error loading blockchain:', error);
  blockchainRecords = [];
}

// Save blockchain to file
const saveBlockchain = () => {
  try {
    fs.writeFileSync(BLOCKCHAIN_FILE, JSON.stringify(blockchainRecords, null, 2));
  } catch (error) {
    console.error('Error saving blockchain:', error);
  }
};

export const recordIdentityEvent = async (eventData) => {
  const previousHash = blockchainRecords.length > 0 
    ? blockchainRecords[blockchainRecords.length - 1].hash 
    : '0';

  const record = {
    id: crypto.randomUUID(),
    ...eventData,
    previousHash,
    blockNumber: blockchainRecords.length + 1,
    recordedAt: new Date().toISOString()
  };

  // Generate hash including previous hash for chain integrity
  record.hash = generateHash({
    ...eventData,
    previousHash,
    blockNumber: record.blockNumber,
    recordedAt: record.recordedAt
  });

  blockchainRecords.push(record);
  saveBlockchain();
  
  console.log(`⛓️  Blockchain: Recorded event "${eventData.eventType}" for user ${eventData.userId}`);
  console.log(`   Block #${record.blockNumber} | Hash: ${record.hash.substring(0, 16)}...`);
  
  return record;
};

export const verifyIdentityRecord = async (recordId) => {
  const recordIndex = blockchainRecords.findIndex(r => r.id === recordId);
  
  if (recordIndex === -1) {
    return { verified: false, message: 'Record not found' };
  }

  const record = blockchainRecords[recordIndex];
  
  // Verify hash
  const { hash, ...dataToVerify } = record;
  const computedHash = generateHash(dataToVerify);

  if (hash !== computedHash) {
    return {
      verified: false,
      record,
      message: 'Record hash mismatch - data may have been tampered'
    };
  }

  // Verify chain integrity (check if previous hash matches)
  if (recordIndex > 0) {
    const previousRecord = blockchainRecords[recordIndex - 1];
    if (record.previousHash !== previousRecord.hash) {
      return {
        verified: false,
        record,
        message: 'Chain integrity broken - previous hash mismatch'
      };
    }
  }

  return {
    verified: true,
    record,
    message: 'Record verified - hash and chain integrity confirmed',
    chainPosition: `Block ${record.blockNumber} of ${blockchainRecords.length}`
  };
};

export const getIdentityHistory = async (userId) => {
  return blockchainRecords
    .filter(r => r.userId === userId)
    .sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt));
};

export const getBlockchainStats = () => {
  return {
    totalBlocks: blockchainRecords.length,
    totalUsers: new Set(blockchainRecords.map(r => r.userId)).size,
    latestBlock: blockchainRecords[blockchainRecords.length - 1],
    chainIntegrity: verifyChainIntegrity()
  };
};

const verifyChainIntegrity = () => {
  for (let i = 1; i < blockchainRecords.length; i++) {
    const currentBlock = blockchainRecords[i];
    const previousBlock = blockchainRecords[i - 1];
    
    if (currentBlock.previousHash !== previousBlock.hash) {
      return {
        valid: false,
        brokenAt: i,
        message: `Chain broken at block ${i}`
      };
    }
  }
  
  return {
    valid: true,
    message: 'Chain integrity verified'
  };
};

function generateHash(data) {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(data))
    .digest('hex');
}

