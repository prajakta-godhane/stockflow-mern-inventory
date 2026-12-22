import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { randomUUID } from 'node:crypto';
import { createApp } from '../src/app.js';
import { Product } from '../src/models.js';

test('MongoDB persists stock changes and protects concurrent withdrawals', {
  skip: !process.env.MONGODB_TEST_URI
}, async () => {
  const dbName = 'stockflow_test_' + randomUUID().replaceAll('-', '');
  try {
    await mongoose.connect(process.env.MONGODB_TEST_URI, { dbName });
    await Product.init();
    const api = request(createApp());
    const { body: { _id } } = await api.post('/api/products').send({
      name:'Test item', sku:'TEST-1', category:'Test', unitCostCents:250, threshold:3, quantity:10
    }).expect(201);
    const responses = await Promise.all([1,2].map(() =>
      api.post('/api/products/' + _id + '/movements').send({type:'out', quantity:7})
    ));
    assert.deepEqual(responses.map(r => r.status).sort(), [200,409]);
    const saved = await Product.findById(_id).lean();
    assert.equal(saved.quantity,3);
    assert.equal(saved.movements.length,2);
    const history = await api.get('/api/movements').expect(200);
    assert.equal(history.body.length,2);
    assert.equal((await api.get('/api/products').expect(200)).body[0].quantity,3);
  } finally {
    if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
