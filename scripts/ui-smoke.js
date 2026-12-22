import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { chromium, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { Item } from '../server/models/Item.js';
import { seedInventory } from '../server/sampleData.js';

let mongo, server, browser;
const port = 4100;
try {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await seedInventory(Item);
  server = spawn(process.execPath, ['server/index.js'], {
    env: { ...process.env, NODE_ENV: 'production', PORT: String(port), MONGODB_URI: mongo.getUri() },
    stdio: 'inherit',
  });
  const baseURL = `http://127.0.0.1:${port}`;
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    try { if ((await fetch(`${baseURL}/api/health`)).ok) { ready = true; break; } } catch { /* starting */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (!ready) throw new Error('Application did not start.');
  browser = await chromium.launch({
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  await page.goto(baseURL);
  await expect(page.getByRole('heading', { name: 'Equipment workspace' })).toBeVisible();
  await expect(page.getByText('Sony A7 IV Camera')).toBeVisible();
  if (process.env.CAPTURE_SCREENSHOTS === '1') {
    await mkdir('docs', { recursive: true });
    await page.screenshot({ path: 'docs/inventory.png', fullPage: true });
  }
  await page.getByRole('button', { name: 'Loan activity' }).click();
  await expect(page.getByText('Alex Morgan')).toBeVisible();
  if (process.env.CAPTURE_SCREENSHOTS === '1') await page.screenshot({ path: 'docs/loans.png', fullPage: true });
  await page.getByRole('button', { name: 'Return' }).first().click();
  await expect(page.getByText('Return recorded. Stock is available again.')).toBeVisible();
  await page.getByRole('button', { name: 'Inventory' }).click();
  await page.getByRole('button', { name: 'Add equipment' }).click();
  await page.getByLabel('Equipment name').fill('Test monitor');
  await page.getByLabel('Storage location').fill('Studio C');
  await page.getByLabel('Total units').fill('2');
  await page.getByRole('dialog').getByRole('button', { name: 'Add equipment' }).click();
  await expect(page.getByText('Test monitor')).toBeVisible();
  const row = page.getByRole('row').filter({ hasText: 'Test monitor' });
  await row.getByRole('button', { name: 'Lend' }).click();
  await page.getByLabel('Borrower name').fill('Taylor');
  await page.getByRole('button', { name: 'Confirm loan' }).click();
  await expect(row.getByText('1 of 2 available')).toBeVisible();
  await page.getByRole('button', { name: 'Loan activity' }).click();
  await expect(page.getByText('Taylor')).toBeVisible();
  console.log('Browser smoke test passed.');
} finally {
  if (browser) await browser.close();
  if (server) server.kill('SIGTERM');
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
}
