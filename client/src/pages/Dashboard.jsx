import { useState, useEffect } from 'react';
import { productApi, customerApi, orderApi } from '../api/client';
import { Package, Users, ShoppingCart, AlertTriangle, TrendingUp, DollarSign } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [pRes, cRes, oRes] = await Promise.all([
          productApi.getAll(0, 1000),
          customerApi.getAll(0, 1000),
          orderApi.getAll(0, 1000),
        ]);
        const products  = pRes.data;
        const customers = cRes.data;
        const orders    = oRes.data;

        const totalRevenue = orders.reduce((s, o) => s + o.total_amount, 0);
        setStats({
          products:  products.length,
          customers: customers.length,
          orders:    orders.length,
          revenue:   totalRevenue,
        });
        setLowStock(products.filter(p => p.quantity_in_stock <= 10).sort((a, b) => a.quantity_in_stock - b.quantity_in_stock));
        setRecentOrders([...orders].reverse().slice(0, 5));
      } catch {
        setError('Failed to load dashboard data. Make sure the API is running.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return (
    <div className="loading-container">
      <div className="spinner" />
      <span>Loading dashboard…</span>
    </div>
  );

  if (error) return (
    <div className="alert alert-error" style={{ margin: '40px auto', maxWidth: 500 }}>
      <AlertTriangle size={18} /> {error}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your inventory & orders</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon blue"><Package size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Products</div>
            <div className="stat-value">{stats.products}</div>
          </div>
        </div>
        <div className="stat-card green">
          <div className="stat-icon green"><Users size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Customers</div>
            <div className="stat-value">{stats.customers}</div>
          </div>
        </div>
        <div className="stat-card purple">
          <div className="stat-icon purple"><ShoppingCart size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Orders</div>
            <div className="stat-value">{stats.orders}</div>
          </div>
        </div>
        <div className="stat-card amber">
          <div className="stat-icon amber"><DollarSign size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value">${stats.revenue.toFixed(2)}</div>
          </div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon red"><AlertTriangle size={22} /></div>
          <div className="stat-info">
            <div className="stat-label">Low Stock Items</div>
            <div className="stat-value">{lowStock.length}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(340px,1fr))', gap: 24 }}>
        {/* Low Stock */}
        <div className="card">
          <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: '1rem', fontWeight: 700 }}>
            <AlertTriangle size={16} color="var(--accent-amber)" /> Low Stock Alerts
          </h3>
          {lowStock.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <p>All products are well stocked 🎉</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {lowStock.map(p => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{p.name}</div>
                    <div className="sku-chip" style={{ marginTop: 4 }}>{p.sku}</div>
                  </div>
                  <span className={`badge ${p.quantity_in_stock === 0 ? 'badge-red' : 'badge-amber'}`}>
                    {p.quantity_in_stock === 0 ? 'Out of Stock' : `${p.quantity_in_stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="card">
          <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8, fontSize: '1rem', fontWeight: 700 }}>
            <TrendingUp size={16} color="var(--accent-blue)" /> Recent Orders
          </h3>
          {recentOrders.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <p>No orders placed yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recentOrders.map(o => (
                <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--bg-input)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>Order #{o.id}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      Customer #{o.customer_id} · {o.items?.length ?? 0} item(s)
                    </div>
                  </div>
                  <span className="badge badge-blue">${o.total_amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
