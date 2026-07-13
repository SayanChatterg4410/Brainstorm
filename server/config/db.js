import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer;

const isLocalMongoUri = (uri) => /mongodb:\/\/(localhost|127\.0\.0\.1)/i.test(uri || '');

const getMongoUri = async () => {
  if (process.env.MONGODB_URI && !isLocalMongoUri(process.env.MONGODB_URI)) {
    return process.env.MONGODB_URI;
  }

  if (!mongoMemoryServer) {
    mongoMemoryServer = await MongoMemoryServer.create();
    console.log('Using embedded MongoDB for local development');
  }

  return mongoMemoryServer.getUri();
};

const connectDB = async () => {
  try {
    const uri = await getMongoUri();
    const conn = await mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB_NAME || 'quiz_exam_system',
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
