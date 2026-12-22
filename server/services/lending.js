import { Types } from 'mongoose';
import { Item } from '../models/Item.js';

export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function borrowItem(itemId, { borrower, quantity, dueAt }) {
  // The availability check and mutation happen in one document update.
  const item = await Item.findOneAndUpdate(
    { _id: itemId, available: { $gte: quantity } },
    { $inc: { available: -quantity }, $push: { loans: {
      _id: new Types.ObjectId(), borrower, quantity, dueAt, borrowedAt: new Date(), returnedAt: null,
    } } },
    { returnDocument: 'after' },
  );
  if (item) return item;
  if (!await Item.exists({ _id: itemId })) throw new AppError(404, 'Item not found.');
  throw new AppError(409, 'Not enough units are available.');
}

export async function returnLoan(itemId, loanId) {
  const existing = await Item.findById(itemId).select('loans');
  if (!existing) throw new AppError(404, 'Item not found.');
  const loan = existing.loans.id(loanId);
  if (!loan || loan.returnedAt) throw new AppError(409, 'Loan was not found or has already been returned.');

  // Match the active loan again so concurrent returns cannot restore stock twice.
  const updated = await Item.findOneAndUpdate(
    { _id: itemId, loans: { $elemMatch: { _id: loanId, returnedAt: null } } },
    { $set: { 'loans.$.returnedAt': new Date() }, $inc: { available: loan.quantity } },
    { returnDocument: 'after' },
  );
  if (!updated) throw new AppError(409, 'Loan has already been returned.');
  return updated;
}
