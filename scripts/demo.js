import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { Item } from '../server/models/Item.js';
import { seedInventory } from '../server/sampleData.js';

const mongo = await MongoMemoryServer.create();
await mongoose.connect(mongo.getUri());
await seedInventory(Item);
process.env.NODE_ENV = 'production';
const { app } = await import('../server/app.js');
const server = app.listen(Number(process.env.PORT || 4100), '127.0.0.1', () => {
  console.log('BorrowBoard demo running at http://127.0.0.1:' + (process.env.PORT || 4100));
});
async function shutdown() {
  server.close();
  await mongoose.disconnect();
  await mongo.stop();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
