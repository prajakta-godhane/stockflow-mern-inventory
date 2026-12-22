export class InputError extends Error {
  constructor(message) { super(message); this.status = 400; }
}

function text(value, label, max) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max)
    throw new InputError(`${label} is required and must be at most ${max} characters.`);
  return value.trim();
}
function integer(value, label, max = 1000000) {
  if (!Number.isSafeInteger(value) || value < 0 || value > max)
    throw new InputError(`${label} must be a whole number between 0 and ${max}.`);
  return value;
}
export function productInput(body, creating = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new InputError('Expected a product object.');
  const data = {
    name: text(body.name, 'Name', 100),
    sku: text(body.sku, 'SKU', 40).toUpperCase(),
    category: text(body.category, 'Category', 60),
    unitCostCents: integer(body.unitCostCents, 'Unit cost', 100000000),
    threshold: integer(body.threshold, 'Reorder threshold')
  };
  if (creating) data.quantity = integer(body.quantity ?? 0, 'Opening quantity');
  return data;
}
export function movementInput(body) {
  if (!body || !['in', 'out'].includes(body.type)) throw new InputError('Movement type must be in or out.');
  const quantity = integer(body.quantity, 'Quantity');
  if (!quantity) throw new InputError('Quantity must be greater than zero.');
  if (body.note !== undefined && (typeof body.note !== 'string' || body.note.length > 200))
    throw new InputError('Note must be at most 200 characters.');
  return { type: body.type, quantity, note: (body.note ?? '').trim(), createdAt: new Date() };
}
