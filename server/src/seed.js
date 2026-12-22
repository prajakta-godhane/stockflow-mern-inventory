import 'dotenv/config';
import mongoose from 'mongoose';
import { Product } from './models.js';

const samples = [
  ['A5 Hardcover Notebook','NB-101','Stationery',25000,42,12],
  ['Gel Pen Set','GP-204','Stationery',18000,8,10],
  ['Canvas Tote Bag','TB-310','Accessories',65000,24,8],
  ['Desk Organizer','DO-118','Office',45000,5,7],
  ['Sticky Notes Pack','SN-221','Stationery',12000,36,10],
  ['Ceramic Mug','CM-406','Accessories',35000,17,6]
];
try {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/stockflow', { serverSelectionTimeoutMS: 5000 });
  for (const [name,sku,category,unitCostCents,quantity,threshold] of samples) {
    await Product.updateOne({ sku }, { $setOnInsert: {
      name,sku,category,unitCostCents,quantity,threshold,archived:false,
      movements:[{ type:'in', quantity, note:'Sample opening stock', createdAt:new Date() }]
    } }, { upsert:true });
  }
  console.log('Sample products added. Existing SKUs were left unchanged.');
} catch (error) {
  console.error('Seed failed:', error.message); process.exitCode = 1;
} finally { await mongoose.disconnect(); }
