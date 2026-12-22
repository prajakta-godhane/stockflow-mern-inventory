import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const port = Number(process.env.PORT || 5000);
try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/stockflow', { serverSelectionTimeoutMS: 5000 });
  const server = createApp().listen(port, '127.0.0.1', () => console.log(`StockFlow API at http://127.0.0.1:${port}`));
  const stop = () => server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
} catch (error) {
  console.error('Could not connect to MongoDB. Check MONGODB_URI and start MongoDB.', error.message);
  process.exit(1);
}
