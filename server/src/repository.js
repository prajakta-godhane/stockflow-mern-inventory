import { Product } from './models.js';

const withoutMovements = { movements: 0 };
export const products = {
  list: () => Product.find({ archived: false }, withoutMovements).sort({ name: 1 }).lean(),
  create: async (data) => {
    const product = await Product.create({
      ...data,
      movements: data.quantity ? [{ type: 'in', quantity: data.quantity, note: 'Opening stock' }] : []
    });
    const { movements, ...result } = product.toObject();
    return result;
  },
  update: (id, data) => Product.findOneAndUpdate(
    { _id: id, archived: false }, { $set: data },
    { new: true, runValidators: true, projection: withoutMovements }
  ).lean(),
  archive: (id) => Product.findOneAndUpdate(
    { _id: id, archived: false }, { $set: { archived: true } }, { new: true }
  ).lean(),
  move: (id, movement) => {
    const filter = { _id: id, archived: false };
    if (movement.type === 'out') filter.quantity = { $gte: movement.quantity };
    const delta = movement.type === 'in' ? movement.quantity : -movement.quantity;
    return Product.findOneAndUpdate(filter, {
      $inc: { quantity: delta }, $push: { movements: movement }
    }, { new: true, projection: withoutMovements }).lean();
  },
  find: (id) => Product.findOne({ _id: id, archived: false }, withoutMovements).lean(),
  history: () => Product.aggregate([
    { $unwind: '$movements' },
    { $sort: { 'movements.createdAt': -1, 'movements._id': -1 } },
    { $limit: 500 },
    { $project: { _id: '$movements._id', productId: '$_id', name: 1, sku: 1,
      type: '$movements.type', quantity: '$movements.quantity',
      note: '$movements.note', createdAt: '$movements.createdAt' } }
  ])
};
