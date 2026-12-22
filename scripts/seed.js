import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../server/db.js';
import { Item } from '../server/models/Item.js';
import { seedInventory } from '../server/sampleData.js';

try {
  await connectDatabase();
  await seedInventory(Item);
  console.log('Sample inventory is ready.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}
