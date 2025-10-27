import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function testConnection() {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log('✅ Successfully connected to MongoDB Atlas!');
    
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not established');
    }

    // Test creating a collection
    await db.createCollection('test');
    console.log('✅ Successfully created test collection!');
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('\nAvailable collections:');
    collections.forEach(collection => {
      console.log(`- ${collection.name}`);
    });
    
    // Cleanup
    await db.dropCollection('test');
    await mongoose.connection.close();
    console.log('\n✅ Connection test completed successfully!');
  } catch (error) {
    if (error instanceof Error) {
      console.error('❌ MongoDB connection error:', error.message);
    } else {
      console.error('❌ An unknown error occurred');
    }
    process.exit(1);
  }
}

testConnection();