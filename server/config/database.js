/**
 * Database Configuration
 * Connects to MongoDB and initializes collections
 */
const { MongoClient, Db } = require('mongodb');
require('dotenv').config({ override: true });

let db = null;

/**
 * Initialize MongoDB connection
 */
async function initializeDB() {
  try {
    const uri = process.env.MONGODB_ATLAS_URI || process.env.MONGODB_URI;

    if (!uri) {
      console.error('❌ MONGODB_URI is not set in environment variables');
      throw new Error('MONGODB_URI is not configured');
    } else {
      const protocol = uri.split(':')[0];
      // Mask credentials if present
      let masked = uri;
      const credentialSplit = uri.split('://');
      if (credentialSplit.length === 2 && credentialSplit[1].includes('@')) {
        const hostPart = credentialSplit[1].split('@')[1];
        masked = `${protocol}://****:****@${hostPart}`;
      }
      console.log(`🔗 Using MongoDB URI protocol: ${protocol}`);
      console.log(`🔗 Effective MongoDB URI (masked): ${masked}`);
    }

    const client = new MongoClient(uri, {
      useUnifiedTopology: true,
    });

    await client.connect();
    console.log('✓ Connected to MongoDB');

    db = client.db(process.env.DB_NAME);

    // Create collections if they don't exist
    const collections = ['patients', 'doctors', 'appointments'];
    
    for (const collection of collections) {
      const exists = await db.listCollections({ name: collection }).hasNext();
      if (!exists) {
        await db.createCollection(collection);
        console.log(`✓ Created collection: ${collection}`);
      }
    }

    // Create indexes for better query performance
    await db.collection('patients').createIndex({ phone: 1 });
    await db.collection('patients').createIndex({ name: 1 });
    await db.collection('doctors').createIndex({ department: 1 });
    await db.collection('appointments').createIndex({ patient_id: 1 });
    await db.collection('appointments').createIndex({ doctor_id: 1 });
    await db.collection('appointments').createIndex({ date: 1 });

    console.log('✓ Indexes created');

    return db;
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    process.exit(1);
  }
}

/**
 * Get database instance
 */
function getDB() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDB first.');
  }
  return db;
}

/**
 * Get collection
 */
function getCollection(collectionName) {
  return getDB().collection(collectionName);
}

module.exports = {
  initializeDB,
  getDB,
  getCollection,
};
