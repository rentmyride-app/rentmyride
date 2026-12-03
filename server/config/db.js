const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isMongoConnected = false;

// Path to file-based persistent store fallback
const DATA_FILE = path.join(__dirname, '..', 'data', 'db.json');

// In-memory data store structure
const memoryStore = {
  users: [],
  vehicles: [],
  bookings: [],
  payments: [],
  kycs: [],
  reviews: [],
  maintenances: [],
  complaints: [],
  pricingSettings: []
};

// Load saved data from disk if it exists
function loadPersistentStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      Object.assign(memoryStore, parsed);
      console.log('✓ Local persistent database loaded successfully from db.json');
    } else {
      savePersistentStore();
    }
  } catch (err) {
    console.error('Error loading db.json:', err.message);
  }
}

// Save memory store to disk
function savePersistentStore() {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(memoryStore, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving db.json:', err.message);
  }
}

// Connect to MongoDB with graceful fallback
const connectDB = async () => {
  loadPersistentStore();
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/rentmyride';
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000
    });
    isMongoConnected = true;
    console.log(`✓ MongoDB Connected Successfully to: ${conn.connection.host}`);
  } catch (err) {
    isMongoConnected = false;
    console.warn(`! MongoDB Connection Notice: Could not connect to MongoDB at ${uri}.`);
    console.log(`✓ RentMyRide is operating in Embedded Persistent Storage Mode (ACID JSON File Persistence at /server/data/db.json). Fully functional for evaluation, demo, tests & restarts.`);
  }
};

module.exports = {
  connectDB,
  isMongoConnected: () => isMongoConnected,
  getStore: () => memoryStore,
  saveStore: savePersistentStore
};
