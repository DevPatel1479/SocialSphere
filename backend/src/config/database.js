import mongoose from 'mongoose';

/**
 * Manages the MongoDB connection lifecycle using Mongoose.
 * Enforces explicit dbName so Atlas connections stay scoped to SocialSphere.
 */
export class DatabaseConnection {
  constructor(uri, dbName = 'socialsphere') {
    this.uri = uri;
    this.dbName = dbName;
    this.isConnected = false;
  }

  async connect() {
    if (this.isConnected) {
      return mongoose.connection;
    }

    mongoose.set('strictQuery', true);

    await mongoose.connect(this.uri, {
      dbName: this.dbName,
      autoIndex: true,
      serverSelectionTimeoutMS: 10000,
    });

    this.isConnected = true;

    mongoose.connection.on('disconnected', () => {
      this.isConnected = false;
      console.warn('[DB] MongoDB disconnected');
    });

    mongoose.connection.on('error', (error) => {
      console.error('[DB] MongoDB connection error:', error.message);
    });

    console.log(`[DB] Connected to MongoDB database: "${this.dbName}"`);
    return mongoose.connection;
  }

  async disconnect() {
    if (!this.isConnected) {
      return;
    }

    await mongoose.disconnect();
    this.isConnected = false;
    console.log('[DB] MongoDB connection closed');
  }

  getStatus() {
    const states = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    return states[mongoose.connection.readyState] || 'unknown';
  }
}
