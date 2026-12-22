import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { app } from '../app.js';
import { Item } from '../models/Item.js';

let mongo;
const sample = { name: 'Field camera', category: 'Camera', total: 3, location: 'Studio A' };
const dueAt = () => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
}, 180000);
beforeEach(async () => { await Item.deleteMany({}); });
afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

describe('equipment ledger', () => {
  it('creates and lists equipment with full availability', async () => {
    const created = await request(app).post('/api/items').send(sample).expect(201);
    expect(created.body.available).toBe(3);
    const list = await request(app).get('/api/items').expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].name).toBe(sample.name);
  });

  it('records a loan and restores stock on return only once', async () => {
    const { body: item } = await request(app).post('/api/items').send(sample).expect(201);
    const { body: borrowed } = await request(app).post(`/api/items/${item._id}/loans`)
      .send({ borrower: 'Alex', quantity: 2, dueAt: dueAt() }).expect(201);
    expect(borrowed.available).toBe(1);
    const loanId = borrowed.loans[0]._id;
    const url = `/api/items/${item._id}/loans/${loanId}/return`;
    const { body: returned } = await request(app).post(url).expect(200);
    expect(returned.available).toBe(3);
    expect(returned.loans[0].returnedAt).toBeTruthy();
    await request(app).post(url).expect(409);
    expect((await Item.findById(item._id)).available).toBe(3);
  });

  it('prevents concurrent loans from exceeding available stock', async () => {
    const { body: item } = await request(app).post('/api/items').send(sample).expect(201);
    const results = await Promise.all([1, 2].map(() => request(app).post(`/api/items/${item._id}/loans`)
      .send({ borrower: 'Alex', quantity: 2, dueAt: dueAt() })));
    expect(results.map(r => r.status).sort()).toEqual([201, 409]);
    const stored = await Item.findById(item._id);
    expect(stored.available).toBe(1);
    expect(stored.loans).toHaveLength(1);
  });

  it('handles concurrent returns without restoring stock twice', async () => {
    const { body: item } = await request(app).post('/api/items').send(sample).expect(201);
    const { body: borrowed } = await request(app).post(`/api/items/${item._id}/loans`)
      .send({ borrower: 'Sam', quantity: 3, dueAt: dueAt() }).expect(201);
    const url = `/api/items/${item._id}/loans/${borrowed.loans[0]._id}/return`;
    const results = await Promise.all([request(app).post(url), request(app).post(url)]);
    expect(results.map(r => r.status).sort()).toEqual([200, 409]);
    expect((await Item.findById(item._id)).available).toBe(3);
  });

  it('rejects invalid inputs and missing resources', async () => {
    await request(app).post('/api/items').send({ ...sample, total: 0 }).expect(400);
    await request(app).post('/api/items').send({ ...sample, category: 'Unknown' }).expect(400);
    await request(app).post('/api/items/not-an-id/loans').send({}).expect(400);
    await request(app).post('/api/items/000000000000000000000001/loans')
      .send({ borrower: 'Alex', quantity: 1, dueAt: dueAt() }).expect(404);
    const { body: item } = await request(app).post('/api/items').send(sample).expect(201);
    await request(app).post(`/api/items/${item._id}/loans`)
      .send({ borrower: '', quantity: 1, dueAt: dueAt() }).expect(400);
    await request(app).post(`/api/items/${item._id}/loans`)
      .send({ borrower: 'Alex', quantity: 1, dueAt: '2000-01-01' }).expect(400);
  });
});
