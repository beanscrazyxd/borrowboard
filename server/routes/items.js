import { Router } from 'express';
import { z } from 'zod';
import { Item } from '../models/Item.js';
import { AppError, borrowItem, returnLoan } from '../services/lending.js';

export const categories = ['Audio', 'Camera', 'Computing', 'Accessories', 'Other'];
const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID.');
const itemInput = z.object({
  name: z.string().trim().min(1).max(100),
  category: z.enum(categories),
  total: z.number().int().min(1).max(1000),
  location: z.string().trim().min(1).max(80),
});
const loanInput = z.object({
  borrower: z.string().trim().min(1).max(80),
  quantity: z.number().int().min(1).max(1000),
  dueAt: z.iso.date().refine(value => value >= new Date().toISOString().slice(0, 10), 'Due date must be today or later.'),
});

export const itemsRouter = Router();
itemsRouter.param('itemId', (req, _res, next, value) => {
  const result = id.safeParse(value);
  next(result.success ? undefined : new AppError(400, 'Invalid item ID.'));
});
itemsRouter.param('loanId', (req, _res, next, value) => {
  const result = id.safeParse(value);
  next(result.success ? undefined : new AppError(400, 'Invalid loan ID.'));
});

itemsRouter.get('/', async (_req, res) => {
  res.json(await Item.find().sort({ createdAt: -1 }).lean());
});
itemsRouter.post('/', async (req, res) => {
  const input = itemInput.parse(req.body);
  const item = await Item.create({ ...input, available: input.total, loans: [] });
  res.status(201).json(item);
});
itemsRouter.post('/:itemId/loans', async (req, res) => {
  const input = loanInput.parse(req.body);
  res.status(201).json(await borrowItem(req.params.itemId, input));
});
itemsRouter.post('/:itemId/loans/:loanId/return', async (req, res) => {
  res.json(await returnLoan(req.params.itemId, req.params.loanId));
});
