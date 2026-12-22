import 'dotenv/config';
import { app } from './app.js';
import { connectDatabase, disconnectDatabase } from './db.js';

try {
  await connectDatabase();
  const port = Number(process.env.PORT || 4000);
  const server = app.listen(port, () => console.log(`BorrowBoard API listening on port ${port}`));
  const shutdown = () => server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
