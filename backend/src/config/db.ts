import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env';

export async function connectDatabase(uri: string = env.mongodbUri): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  try {
    await mongoose.connect(uri);
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (
      uri.startsWith('mongodb+srv://') &&
      (err.code === 'ECONNREFUSED' || err.code === 'ETIMEOUT' || err.code === 'ENOTFOUND')
    ) {
      // Windows/ISP DNS resolvers sometimes block SRV lookups required by mongodb+srv:// URIs
      dns.setServers(['1.1.1.1', '8.8.8.8']);
      await mongoose.connect(uri);
      return;
    }
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
