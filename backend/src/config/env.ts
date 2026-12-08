import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

if (isProd && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required in production.');
}

if (isProd && !process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI environment variable is required in production.');
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongodbUri:
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ocai_awards_2026',
  jwtSecret:
    process.env.JWT_SECRET || 'ocai_awards_2026_local_dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
} as const;
