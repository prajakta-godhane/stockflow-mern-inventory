import express from 'express';
import { products } from './repository.js';
import { InputError, productInput, movementInput } from './validation.js';

export function createApp(repo = products) {
  const app = express();
  app.use(express.json({ limit: '32kb' }));
  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.param('id', (req, _res, next, id) => {
    if (!/^[a-f\d]{24}$/i.test(id)) return next(new InputError('Invalid product ID.'));
    next();
  });
  app.get('/api/products', async (_req, res) => res.json(await repo.list()));
  app.post('/api/products', async (req, res) => res.status(201).json(await repo.create(productInput(req.body, true))));
  app.put('/api/products/:id', async (req, res) => {
    const item = await repo.update(req.params.id, productInput(req.body));
    return item ? res.json(item) : res.status(404).json({ error: 'Product not found.' });
  });
  app.delete('/api/products/:id', async (req, res) => {
    const item = await repo.archive(req.params.id);
    return item ? res.json({ message: 'Product archived.' }) : res.status(404).json({ error: 'Product not found.' });
  });
  app.post('/api/products/:id/movements', async (req, res) => {
    const movement = movementInput(req.body);
    const item = await repo.move(req.params.id, movement);
    if (item) return res.json(item);
    if (!(await repo.find(req.params.id))) return res.status(404).json({ error: 'Product not found.' });
    return res.status(409).json({ error: 'Not enough stock for this withdrawal.' });
  });
  app.get('/api/movements', async (_req, res) => res.json(await repo.history()));
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
  app.use((err, _req, res, _next) => {
    if (err.code === 11000) return res.status(409).json({ error: 'This SKU already exists, including archived products.' });
    if (err instanceof InputError || err.type === 'entity.parse.failed')
      return res.status(400).json({ error: err instanceof InputError ? err.message : 'Invalid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
    console.error(err);
    return res.status(500).json({ error: 'An unexpected error occurred.' });
  });
  return app;
}
