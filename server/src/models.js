import mongoose from 'mongoose';

const movementSchema = new mongoose.Schema({
  type: { type: String, enum: ['in', 'out'], required: true },
  quantity: { type: Number, required: true, min: 1 },
  note: { type: String, default: '', maxlength: 200 },
  createdAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  sku: { type: String, required: true, trim: true, uppercase: true, maxlength: 40, unique: true },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  unitCostCents: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 0, default: 0 },
  threshold: { type: Number, required: true, min: 0, default: 10 },
  archived: { type: Boolean, default: false },
  movements: [movementSchema]
}, { timestamps: true });

export const Product = mongoose.model('Product', productSchema);
