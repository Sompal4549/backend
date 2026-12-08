import dns from 'dns';
import mongoose from 'mongoose';
import { config } from './app.config';

const isSrvDnsError = (error: unknown): boolean => {
  if (!error || typeof error !== 'object') return false;
  const err = error as { syscall?: string; code?: string; message?: string };
  return (
    err.syscall === 'querySrv' ||
    (typeof err.message === 'string' && err.message.includes('querySrv'))
  );
};

export const connectDatabase = async (): Promise<void> => {
  const connectOptions = {
    autoIndex: true,
    serverSelectionTimeoutMS: 15000, // Increased for Atlas resolution
  };

  try {
    const maskedUri = config.mongoUri.replace(/:([^@]+)@/, ':****@');
    console.log(`Connecting to MongoDB at: ${maskedUri}`);

    try {
      await mongoose.connect(config.mongoUri, connectOptions);
    } catch (firstError) {
      if (config.mongoUri.startsWith('mongodb+srv://') && isSrvDnsError(firstError)) {
        console.warn('MongoDB SRV DNS lookup failed on default DNS; retrying with public DNS (8.8.8.8, 1.1.1.1)...');
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(config.mongoUri, connectOptions);
      } else {
        throw firstError;
      }
    }

    console.log(`MongoDB connected successfully to database: ${mongoose.connection.name}`);
    if (mongoose.connection.name === 'test' && config.mongoUri.startsWith('mongodb+srv://')) {
      console.warn("Warning: Connected to default 'test' database. Add '/ensis' to MONGO_URI_MAIN to use the 'ensis' database.");
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};
