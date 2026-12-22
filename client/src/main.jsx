import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LayoutDashboard, Boxes, ArrowLeftRight, BellRing, Package, CircleDollarSign, TriangleAlert,
  Plus, Search, Download, ChevronRight, PanelLeft, Pencil, Archive, ArrowDownLeft, ArrowUpRight,
  X, TrendingUp, Warehouse, RefreshCw, Menu, Layers3, ClipboardList } from 'lucide-react';
import './style.css';

const money = cents => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(cents / 100);
const number = value => new Intl.NumberFormat('en-IN').format(value);
const date = value => new Date(value).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const low = p => p.quantity <= p.threshold;
const nav = [
  ['Overview', LayoutDashboard], ['Products', Boxes], ['Stock movements', ArrowLeftRight], ['Reorder alerts', BellRing]
];
async function api(path, options = {}) {
  const response = await fetch('/api' + path, {
    ...options, headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
const send = (path, method, data) => api(path, { method, body: JSON.stringify(data) });

function App() {
  const [page, setPage] = useState('Overview');
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [menu, setMenu] = useState(false);
  async function refresh() {
    setLoading(true);
    try {
      const [p, h] = await Promise.all([api('/products'), api('/movements')]);
      setProducts(p); setHistory(h); setError('');
    } catch (e) { setError(e.message === 'Failed to fetch' ? 'Cannot reach the API. Check that the server and MongoDB are running.' : e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  function navigate(next) { setPage(next); setQuery(''); setFilter('All'); setMenu(false); }
  async function complete(message) { setModal(null); setNotice(message); await refresh(); }
  const alerts = products.filter(low);
  const total = products.reduce((sum, p) => sum + p.quantity * p.unitCostCents, 0);
  const visible = useMemo(() => products.filter(p =>
    (page !== 'Reorder alerts' || low(p)) &&
    (filter === 'All' || (filter === 'Low stock' ? low(p) : !low(p))) &&
    [p.name, p.sku, p.category].some(v => v.toLowerCase().includes(query.toLowerCase()))
  ), [products, page, query, filter]);
  function exportCsv() {
    const escape = x => '"' + String(x).replaceAll('"', '""') + '"';
    const rows = [['SKU','Name','Category','Quantity','Unit cost (INR)','Threshold','Status'],
      ...visible.map(p => [p.sku,p.name,p.category,p.quantity,(p.unitCostCents/100).toFixed(2),p.threshold,low(p) ? 'Low stock' : 'In stock'])];
    const blob = new Blob([rows.map(row => row.map(escape).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'stockflow-inventory.csv'; a.click(); URL.revokeObjectURL(url);
  }
  return <div className="shell">
    <aside className={'sidebar ' + (menu ? 'open' : '')}>
      <div className="brand"><div className="brandmark"><Layers3 size={25}/></div><div><strong>StockFlow</strong><small>INVENTORY WORKSPACE</small></div></div>
      <div className="navlabel">WORKSPACE</div>
      <nav>{nav.map(([label, Icon]) => <button key={label} className={'navitem ' + (page === label ? 'active' : '')} onClick={() => navigate(label)}>
        <Icon size={19}/><span>{label}</span>{label === 'Reorder alerts' && alerts.length > 0 && <b className="navcount">{alerts.length}</b>}
      </button>)}</nav>
      <div className="sidebottom"><div className="workspace-icon"><Warehouse size={20}/></div><div><strong>Shop workspace</strong><small>Inventory management</small></div></div>
    </aside>
    {menu && <div className="shade" onClick={() => setMenu(false)}/>}
    <main>
      <header className="topbar"><div className="crumb"><button className="mobile" onClick={() => setMenu(!menu)} aria-label="Open navigation"><Menu size={20}/></button><PanelLeft size={17}/><span>Workspace</span><ChevronRight size={15}/><strong>{page}</strong></div>
      <span className="today">{new Date().toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' })}</span></header>
      <div className="content">
        <div className="heading"><div><div className="eyebrow">INVENTORY MANAGEMENT</div>
          <h1>{page === 'Overview' ? 'Inventory overview' : page}</h1>
          <p>{({ Overview: 'A clear view of your stock and what needs attention.', Products: 'Manage your catalog and keep product details up to date.', 'Stock movements': 'Track incoming and outgoing inventory.', 'Reorder alerts': 'Products at or below their reorder threshold.' })[page]}</p></div>
          <div className="actions">{page === 'Stock movements' ? <button className="primary" onClick={() => setModal({ kind:'move' })}><Plus size={18}/> Record movement</button> :
          <button className="primary" onClick={() => setModal({ kind:'product' })}><Plus size={18}/> Add product</button>}</div></div>
        {error && <div className="errorbox">{error} <button onClick={refresh}><RefreshCw size={15}/> Retry</button></div>}
        {page === 'Overview' && <>
          <section className="stats">
            <Stat icon={Package} tone="green" label="Total products" value={number(products.length)} detail="Active catalog items"/>
            <Stat icon={CircleDollarSign} tone="blue" label="Inventory value" value={money(total)} detail="Based on unit cost"/>
            <Stat icon={TriangleAlert} tone="amber" label="Low-stock products" value={number(alerts.length)} detail="At or below threshold"/>
          </section>
          <section className="attention"><div className="attention-icon"><BellRing size={22}/></div><div><h3>{alerts.length ? 'Reorder attention needed' : 'Stock levels look good'}</h3>
            <p>{alerts.length ? `${alerts.length} product${alerts.length === 1 ? '' : 's'} need a stock review.` : 'No products are currently below their reorder threshold.'}</p></div>
            <button className="outline" onClick={() => navigate('Reorder alerts')}>View alerts <ChevronRight size={16}/></button></section>
        </>}
        {page === 'Stock movements' ? <section className="panel"><div className="panelhead"><div><h2>Movement history</h2><p>Most recent 500 stock changes</p></div><ClipboardList size={20}/></div>
          <div className="tablewrap"><table><thead><tr><th>Product</th><th>Type</th><th>Quantity</th><th>Note</th><th>Date</th></tr></thead>
          <tbody>{history.map(m => <tr key={m._id}><td><strong>{m.name}</strong><small>{m.sku}</small></td><td><span className={'badge '+(m.type === 'in' ? 'good' : 'warn')}>{m.type === 'in' ? <ArrowDownLeft size={13}/> : <ArrowUpRight size={13}/>} Stock {m.type}</span></td><td>{m.quantity}</td><td>{m.note || '—'}</td><td>{date(m.createdAt)}</td></tr>)}</tbody></table></div>
          {!history.length && <Empty text={loading ? 'Loading movements…' : 'No stock movements yet.'}/>}</section> :
          <section className="panel"><div className="panelhead"><div><h2>{page === 'Reorder alerts' ? 'Items to reorder' : 'Product inventory'}</h2><p>{visible.length} product{visible.length === 1 ? '' : 's'} in this view</p></div>
            <button className="outline" onClick={exportCsv} disabled={!visible.length}><Download size={16}/> Export CSV</button></div>
            <div className="toolbar"><label className="search"><Search size={17}/><input placeholder="Search name, SKU or category" value={query} onChange={e => setQuery(e.target.value)}/></label>
            {page !== 'Reorder alerts' && <select aria-label="Filter stock status" value={filter} onChange={e => setFilter(e.target.value)}><option>All</option><option>Low stock</option><option>In stock</option></select>}</div>
            <div className="tablewrap"><table><thead><tr><th>Product</th><th>Category</th><th>On hand</th><th>Unit cost</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{(page === 'Overview' ? visible.slice(0, 8) : visible).map(p => <tr key={p._id}>
                <td><div className="productcell"><div className="producticon"><Package size={18}/></div><div><strong>{p.name}</strong><small>{p.sku}</small></div></div></td>
                <td>{p.category}</td><td><strong>{number(p.quantity)}</strong> <span className="muted">units</span></td><td>{money(p.unitCostCents)}</td>
                <td><span className={'badge '+(low(p) ? 'warn' : 'good')}><i/>{low(p) ? 'Low stock' : 'In stock'}</span></td>
                <td><div className="rowactions"><button title="Record stock movement" onClick={() => setModal({kind:'move', product:p})}><ArrowLeftRight size={16}/></button>
                <button title="Edit product" onClick={() => setModal({kind:'product', product:p})}><Pencil size={16}/></button>
                <button title="Archive product" onClick={() => setModal({kind:'archive', product:p})}><Archive size={16}/></button></div></td>
              </tr>)}</tbody></table></div>
            {!visible.length && <Empty text={loading ? 'Loading inventory…' : query || filter !== 'All' ? 'No matching products.' : page === 'Reorder alerts' ? 'No reorder alerts.' : 'No products yet. Add your first product to get started.'}/>}
            {page === 'Overview' && visible.length > 8 && <button className="viewall" onClick={() => navigate('Products')}>View all products <ChevronRight size={15}/></button>}
          </section>}
      </div>
    </main>
    {modal && <Editor modal={modal} products={products} close={() => setModal(null)} complete={complete}/>}
    {notice && <div className="toast">{notice}</div>}
  </div>;
}
function Stat({ icon: Icon, tone, label, value, detail }) {
  return <article className="stat"><div className={'staticon '+tone}><Icon size={21}/></div><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}
function Empty({text}) { return <div className="empty"><Boxes size={26}/><p>{text}</p></div>; }
function Editor({ modal, products, close, complete }) {
  const p = modal.product;
  const [form, setForm] = useState({
    name: p?.name || '', sku: p?.sku || '', category: p?.category || '',
    cost: p ? (p.unitCostCents / 100).toFixed(2) : '', threshold: p?.threshold ?? 10,
    quantity: modal.kind === 'move' ? 1 : 0, type: 'in', note: '', productId: p?._id || ''
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (key, value) => setForm(f => ({ ...f, [key]: value }));
  useEffect(() => {
    const listener = e => { if (e.key === 'Escape' && !busy) close(); };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [busy, close]);
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      if (modal.kind === 'archive') {
        await api('/products/' + p._id, { method:'DELETE' }); await complete('Product archived.');
      } else if (modal.kind === 'move') {
        await send('/products/' + form.productId + '/movements', 'POST', {
          type: form.type, quantity: Number(form.quantity), note: form.note
        }); await complete('Stock movement recorded.');
      } else {
        const data = { name: form.name, sku: form.sku, category: form.category,
          unitCostCents: Math.round(Number(form.cost) * 100), threshold: Number(form.threshold) };
        if (!p) data.quantity = Number(form.quantity);
        await send('/products' + (p ? '/' + p._id : ''), p ? 'PUT' : 'POST', data);
        await complete(p ? 'Product updated.' : 'Product added.');
      }
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  const field = (label, key, props = {}) => <label className="field">{label}<input required value={form[key]} onChange={e => change(key, e.target.value)} {...props}/></label>;
  const title = modal.kind === 'archive' ? 'Archive product' : modal.kind === 'move' ? 'Record stock movement' : p ? 'Edit product' : 'Add product';
  return <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget && !busy) close(); }}>
    <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
      <div className="dialoghead"><h2>{title}</h2><button className="iconbtn" disabled={busy} onClick={close} aria-label="Close"><X size={20}/></button></div>
      <form onSubmit={submit}>
        {modal.kind === 'archive' ? <p>Archive <strong>{p.name}</strong>? It will disappear from the active catalog. Its movement history will remain.</p> :
        modal.kind === 'move' ? <>
          <label className="field">Product<select required value={form.productId} onChange={e => change('productId', e.target.value)}>
            <option value="">Select product</option>{products.map(item => <option key={item._id} value={item._id}>{item.name} · {item.quantity} units</option>)}
          </select></label>
          <div className="formgrid"><label className="field">Movement type<select value={form.type} onChange={e => change('type', e.target.value)}><option value="in">Stock in</option><option value="out">Stock out</option></select></label>
          {field('Quantity', 'quantity', { type:'number', min:1, max:1000000, step:1 })}</div>
          <label className="field">Note (optional)<input value={form.note} maxLength={200} onChange={e => change('note', e.target.value)} placeholder="e.g. Supplier delivery"/></label>
        </> : <>
          {field('Product name', 'name', { maxLength:100, placeholder:'e.g. A5 notebook' })}
          <div className="formgrid">{field('SKU', 'sku', { maxLength:40, placeholder:'NB-001' })}{field('Category', 'category', { maxLength:60, placeholder:'Stationery' })}</div>
          <div className="formgrid">{field('Unit cost (INR)', 'cost', { type:'number', min:0, max:1000000, step:'0.01', placeholder:'0.00' })}
          {field('Reorder threshold', 'threshold', { type:'number', min:0, max:1000000, step:1 })}</div>
          {!p && field('Opening quantity', 'quantity', { type:'number', min:0, max:1000000, step:1 })}
        </>}
        {error && <div className="errorbox">{error}</div>}
        <div className="dialogactions"><button type="button" className="outline" disabled={busy} onClick={close}>Cancel</button>
        <button className="primary" disabled={busy || (modal.kind === 'move' && !products.length)}>{busy ? 'Saving…' : modal.kind === 'archive' ? 'Archive product' : 'Save'}</button></div>
      </form>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
