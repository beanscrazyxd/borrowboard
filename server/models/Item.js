import mongoose from 'mongoose';

const loanSchema = new mongoose.Schema({
  borrower: { type: String, required: true, trim: true, maxlength: 80 },
  quantity: { type: Number, required: true, min: 1 },
  borrowedAt: { type: Date, required: true, default: Date.now },
  dueAt: { type: Date, required: true },
  returnedAt: { type: Date, default: null },
}, { _id: true });

const itemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  category: { type: String, required: true, enum: ['Audio', 'Camera', 'Computing', 'Accessories', 'Other'] },
  total: { type: Number, required: true, min: 1 },
  available: { type: Number, required: true, min: 0 },
  location: { type: String, required: true, trim: true, maxlength: 80 },
  loans: [loanSchema],
}, { timestamps: true });

export const Item = mongoose.model('Item', itemSchema);
