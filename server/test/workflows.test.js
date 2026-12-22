import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

// Isolated repository for HTTP workflow tests. MongoDB persistence is tested separately.
function fixture() {
  const items = new Map(), history = [];
  let sequence = 0;
  const id = () => (++sequence).toString(16).padStart(24, '0');
  const repo = {
    list: async () => [...items.values()].filter(p => !p.archived),
    create: async data => {
      if ([...items.values()].some(p => p.sku === data.sku)) throw Object.assign(new Error('duplicate'), { code:11000 });
      const p = { ...data, _id:id(), archived:false };
      items.set(p._id,p);
      if (p.quantity) history.push({ _id:id(), productId:p._id, type:'in', quantity:p.quantity });
      return p;
    },
    find: async key => { const p = items.get(key); return p && !p.archived ? p : null; },
    update: async (key,data) => {
      const p = items.get(key); if (!p || p.archived) return null;
      if ([...items.values()].some(x => x._id !== key && x.sku === data.sku)) throw Object.assign(new Error(), {code:11000});
      return Object.assign(p,data);
    },
    archive: async key => { const p = items.get(key); if (!p || p.archived) return null; p.archived = true; return p; },
    move: async (key,m) => {
      const p = items.get(key); if (!p || p.archived || (m.type === 'out' && m.quantity > p.quantity)) return null;
      p.quantity += m.type === 'in' ? m.quantity : -m.quantity;
      history.push({ _id:id(), productId:key, ...m }); return p;
    },
    history: async () => [...history].reverse()
  };
  return request(createApp(repo));
}
const product = { name:'Notebook', sku:'nb-1', category:'Stationery', unitCostCents:500, threshold:10, quantity:12 };

test('create, normalize, list, edit and archive a product', async () => {
  const api = fixture();
  const created = await api.post('/api/products').send(product).expect(201);
  assert.equal(created.body.sku,'NB-1');
  const id = created.body._id;
  await api.post('/api/products').send(product).expect(409);
  const edited = await api.put('/api/products/'+id).send({ ...product, name:'Journal' }).expect(200);
  assert.equal(edited.body.name,'Journal');
  assert.equal((await api.get('/api/products').expect(200)).body.length,1);
  await api.delete('/api/products/'+id).expect(200);
  assert.equal((await api.get('/api/products').expect(200)).body.length,0);
  assert.equal((await api.get('/api/movements').expect(200)).body.length,1);
});

test('stock movements update quantity and reject overdrafts', async () => {
  const api = fixture();
  const { body:{ _id:id } } = await api.post('/api/products').send(product).expect(201);
  const path = '/api/products/'+id+'/movements';
  assert.equal((await api.post(path).send({type:'out', quantity:5}).expect(200)).body.quantity,7);
  await api.post(path).send({type:'out', quantity:8}).expect(409);
  assert.equal((await api.post(path).send({type:'in', quantity:3}).expect(200)).body.quantity,10);
  assert.equal((await api.get('/api/movements').expect(200)).body.length,3);
});

test('reject invalid inputs and missing products', async () => {
  const api = fixture();
  await api.post('/api/products').send({...product, quantity:-1}).expect(400);
  await api.post('/api/products').send({...product, unitCostCents:1.5}).expect(400);
  await api.post('/api/products').send({...product, name:'  '}).expect(400);
  await api.post('/api/products/bad/movements').send({type:'in',quantity:1}).expect(400);
  await api.post('/api/products/000000000000000000000001/movements').send({type:'in',quantity:1}).expect(404);
  await api.post('/api/products/000000000000000000000001/movements').send({type:'out',quantity:0}).expect(400);
  await api.post('/api/products').set('Content-Type','application/json').send('{').expect(400);
});
