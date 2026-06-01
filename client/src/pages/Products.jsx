import { useState, useEffect, useCallback } from 'react';
import { productApi } from '../api/client';
import { Plus, Pencil, Trash2, Package, X, AlertTriangle, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

function ProductModal({ product, onClose, onSaved }) {
  const editing = !!product;
  const [form, setForm] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    price: product?.price ?? '',
    quantity_in_stock: product?.quantity_in_stock ?? '',
    description: product?.description || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.sku.trim()) e.sku = 'SKU is required';
    if (form.price === '' || isNaN(form.price) || Number(form.price) < 0) e.price = 'Valid price (≥0) required';
    if (form.quantity_in_stock === '' || isNaN(form.quantity_in_stock) || Number(form.quantity_in_stock) < 0) e.quantity_in_stock = 'Valid quantity (≥0) required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), quantity_in_stock: Number(form.quantity_in_stock) };
      if (editing) await productApi.update(product.id, payload);
      else await productApi.create(payload);
      toast.success(editing ? 'Product updated!' : 'Product created!');
      onSaved();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Something went wrong';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{editing ? 'Edit Product' : 'Add Product'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="e.g. Wireless Mouse" />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">SKU / Code *</label>
                <input className="form-input" value={form.sku} onChange={e => setForm(f => ({...f, sku: e.target.value}))} placeholder="e.g. WM-001" style={{textTransform:'uppercase'}} />
                {errors.sku && <span className="form-error">{errors.sku}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Price ($) *</label>
                <input className="form-input" type="number" min="0" step="0.01" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} placeholder="0.00" />
                {errors.price && <span className="form-error">{errors.price}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Quantity in Stock *</label>
                <input className="form-input" type="number" min="0" step="1" value={form.quantity_in_stock} onChange={e => setForm(f => ({...f, quantity_in_stock: e.target.value}))} placeholder="0" />
                {errors.quantity_in_stock && <span className="form-error">{errors.quantity_in_stock}</span>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="Optional product description…" />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productApi.getAll(0, 1000);
      setProducts(res.data);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await productApi.delete(id);
      toast.success('Product deleted');
      setProducts(p => p.filter(x => x.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to delete product');
    } finally {
      setDeletingId(null);
    }
  };

  const onSaved = () => { setShowModal(false); setEditing(null); load(); };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">{products.length} product{products.length !== 1 ? 's' : ''} in inventory</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={load}><RefreshCw size={16} /></button>
          <button className="btn btn-primary" onClick={() => { setEditing(null); setShowModal(true); }}>
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner" /><span>Loading products…</span></div>
      ) : products.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Package size={48} />
            <h3>No products yet</h3>
            <p>Click "Add Product" to create your first product</p>
          </div>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td style={{ color: 'var(--text-muted)' }}>#{p.id}</td>
                  <td><strong>{p.name}</strong></td>
                  <td><span className="sku-chip">{p.sku}</span></td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${p.quantity_in_stock === 0 ? 'badge-red' : p.quantity_in_stock <= 10 ? 'badge-amber' : 'badge-green'}`}>
                      {p.quantity_in_stock === 0 ? 'Out of Stock' : `${p.quantity_in_stock} units`}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.description || '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setEditing(p); setShowModal(true); }} title="Edit">
                        <Pencil size={15} />
                      </button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(p.id)} disabled={deletingId === p.id} title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <ProductModal
          product={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
