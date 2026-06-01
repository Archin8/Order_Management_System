import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, Users, ShoppingCart,
  BarChart3, Menu, X, Boxes
} from 'lucide-react';
import { useState } from 'react';
import './Sidebar.css';

const navItems = [
  { label: 'Overview', items: [
    { to: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  ]},
  { label: 'Management', items: [
    { to: '/products',  icon: <Package size={18} />,      label: 'Products' },
    { to: '/customers', icon: <Users size={18} />,        label: 'Customers' },
    { to: '/orders',    icon: <ShoppingCart size={18} />, label: 'Orders' },
  ]},
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button className="sidebar-toggle" onClick={() => setOpen(o => !o)} aria-label="Toggle menu">
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay for mobile */}
      {open && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 99, background: 'rgba(0,0,0,0.5)' }}
          onClick={() => setOpen(false)}
        />
      )}

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-inner">
            <div className="sidebar-logo-icon">
              <Boxes size={20} />
            </div>
            <div className="sidebar-logo-text">
              <h2>InvenFlow</h2>
              <span>Management System</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(section => (
            <div key={section.label}>
              <div className="nav-section-label">{section.label}</div>
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  {item.icon}
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Footer status */}
        <div className="sidebar-footer">
          <div className="api-status">
            <div className="status-dot" />
            <span>API Connected · localhost:8000</span>
          </div>
        </div>
      </aside>
    </>
  );
}
