import { useState, useEffect, useCallback } from 'react';
import { orderApi, customerApi, productApi } from '../api/client';
import { Plus, Trash2, ShoppingCart, X, RefreshCw, Eye, PlusCircle, MinusCircle } from 'lucide-react';
import toast from 'react-hot-toast';

/* ── Order Detail Modal ──────────────────────────────────────────────────── */
function OrderDetailModal({ order, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Order #{order.id}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div style={{ padding: '12px 16px', background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Customer ID</div>
              <div style={{ fontWeight: 700, marginTop: 4 }}>#{order.customer_id}</div>
            </div>
            <div style={{ padding: '12px 16px', background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Order Date</div>
              <div style={{ fontWeight: 700, marginTop: 4 }}>{order.created_at ? new Date(order.created_at).toLocaleString() : '—'}</div>
            </div>
          </div>

          <div>
            <h4 style={{ marginBottom: 12, color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Order Items</h4>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Product ID</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map(item => (
                    <tr key={item.id}>
                      <td>Product #{item.product_id}</td>
                      <td>{item.quantity}</td>
                      <td>${item.unit_price.toFixed(2)}</td>
                      <td><strong>${(item.quantity * item.unit_price).toFixed(2)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 16px', background: 'var(--accent-blue-glow)', borderRadius: 8, border: '1px solid rgba(59,130,246,0.3)' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Amount</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-blue)' }}>${order.total_amount.toFixed(2)}</div>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

/* ── Create Order Modal ──────────────────────────────────────────────────── */
function CreateOrderModal({ customers, products, onClose, onSaved }) {
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const addItem = () => setItems(i => [...i, { product_id: '', quantity: 1 }]);
  const removeItem = (idx) => setItems(i => i.filter((_, j) => j !== idx));
  const updateItem = (idx, field, value) => setItems(i => i.map((item, j) => j === idx ? {...item, [field]: value} : item));

  const calcTotal = () => items.reduce((sum, item) => {
    const p = products.find(p => p.id === Number(item.product_id));
    return sum + (p ? p.price * Number(item.quantity || 0) : 0);
  }, 0);

  const validate = () => {
    const e = {};
    if (!customerId) e.customer = 'Please select a customer';
    items.forEach((item, i) => {
      if (!item.product_id) e[`product_${i}`] = 'Select a product';
      if (!item.quantity || Number(item.quantity) < 1) e[`qty_${i}`] = 'Qty must be ≥ 1';
    });
    const ids = items.map(i => i.product_id).filter(Boolean);
    if (new Set(ids).size !== ids.length) e.duplicate = 'Duplicate products detected';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      await orderApi.create({
        customer_id: Number(customerId),
        items: items.map(i => ({ product_id: Number(i.product_id), quantity: Number(i.quantity) })),
      });
      toast.success('Order placed successfully!');
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create order');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Create New Order</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Customer */}
            <div className="form-group">
              <label className="form-label">Customer *</label>
              <select className="form-select" value={customerId} onChange={e => setCustomerId(e.target.value)}>
                <option value="">— Select a customer —</option>
                {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>)}
              </select>
              {errors.customer && <span className="form-error">{errors.customer}</span>}
            </div>

            {/* Items */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <label className="form-label" style={{ margin: 0 }}>Order Items *</label>
                <button type="button" className="btn btn-ghost btn-sm" onClick={addItem}>
                  <PlusCircle size={14} /> Add Item
                </button>
              </div>

              {errors.duplicate && <div className="alert alert-error" style={{ marginBottom: 10 }}>{errors.duplicate}</div>}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map((item, idx) => {
                  const selectedProduct = products.find(p => p.id === Number(item.product_id));
                  return (
                    <div key={idx} className="order-item-row">
                      <div className="form-group" style={{ gap: 4 }}>
                        <select className="form-select" value={item.product_id} onChange={e => updateItem(idx, 'product_id', e.target.value)}>
                          <option value="">— Select product —</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name} (Stock: {p.quantity_in_stock})</option>
                          ))}
                        </select>
                        {errors[`product_${idx}`] && <span className="form-error">{errors[`product_${idx}`]}</span>}
                      </div>
                      <div className="form-group" style={{ gap: 4, width: 90 }}>
                        <input className="form-input" type="number" min="1" value={item.quantity} onChange={e => updateItem(idx, 'quantity', e.target.value)} placeholder="Qty" />
                        {errors[`qty_${idx}`] && <span className="form-error">{errors[`qty_${idx}`]}</span>}
                      </div>
                      <div style={{ color: 'var(--accent-green)', fontWeight: 700, fontSize: '0.9rem', minWidth: 80, textAlign: 'right' }}>
                        {selectedProduct ? `$${(selectedProduct.price * Number(item.quantity || 0)).toFixed(2)}` : '—'}
                      </div>
                      {items.length > 1 && (
                        <button type="button" className="btn btn-danger btn-icon btn-sm" onClick={() => removeItem(idx)}>
                          <MinusCircle size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Total preview */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 16px', background: 'var(--accent-blue-glow)', borderRadius: 8, border: '1px solid rgba(59,130,246,0.3)' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Estimated Total</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-blue)' }}>${calcTotal().toFixed(2)}</div>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Placing Order…' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Orders Page ──────────────────────────────────────────────────────────── */
export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [oRes, cRes, pRes] = await Promise.all([
        orderApi.getAll(0, 1000),
        customerApi.getAll(0, 1000),
        productApi.getAll(0, 1000),
      ]);
      setOrders([...oRes.data].reverse());
      setCustomers(cRes.data);
      setProducts(pRes.data);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!confirm('Cancel this order? Stock will be restored.')) return;
    setDeletingId(id);
    try {
      await orderApi.delete(id);
      toast.success('Order cancelled & stock restored');
      setOrders(o => o.filter(x => x.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to cancel order');
    } finally {
      setDeletingId(null);
    }
  };

  const getCustomerName = (id) => customers.find(c => c.id === id)?.full_name || `Customer #${id}`;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">{orders.length} order{orders.length !== 1 ? 's' : ''} total</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" onClick={load}><RefreshCw size={16} /></button>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> New Order
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner" /><span>Loading orders…</span></div>
      ) : orders.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <ShoppingCart size={48} />
            <h3>No orders yet</h3>
            <p>Click "New Order" to place your first order</p>
          </div>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td style={{ color: 'var(--text-muted)' }}>#{o.id}</td>
                  <td><strong>{getCustomerName(o.customer_id)}</strong></td>
                  <td>
                    <span className="badge badge-blue">{o.items?.length ?? 0} item{o.items?.length !== 1 ? 's' : ''}</span>
                  </td>
                  <td><strong style={{ color: 'var(--accent-green)' }}>${o.total_amount.toFixed(2)}</strong></td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                    {o.created_at ? new Date(o.created_at).toLocaleDateString() : '—'}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setViewOrder(o)} title="View Details">
                        <Eye size={15} />
                      </button>
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(o.id)} disabled={deletingId === o.id} title="Cancel Order">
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

      {showCreate && (
        <CreateOrderModal
          customers={customers}
          products={products}
          onClose={() => setShowCreate(false)}
          onSaved={() => { setShowCreate(false); load(); }}
        />
      )}

      {viewOrder && <OrderDetailModal order={viewOrder} onClose={() => setViewOrder(null)} />}
    </div>
  );
}
