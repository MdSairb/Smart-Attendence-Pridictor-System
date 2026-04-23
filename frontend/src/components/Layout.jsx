import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/subjects', label: 'Subjects', icon: '📚' },
  { to: '/predictor', label: 'Predictor', icon: '🔮' },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240,
        background: 'white',
        borderRight: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 100,
        boxShadow: '2px 0 8px rgba(0,0,0,0.04)',
      }}>
        {/* Logo */}
        <div style={{ padding: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18,
            }}>📅</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>Attendance</div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#2563eb' }}>Predictor</div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #e5e7eb' }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 700, color: '#2563eb', marginBottom: 8,
          }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{user?.name}</div>
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>
            {user?.rollNumber || user?.email}
          </div>
          {user?.section && (
            <div style={{ fontSize: 12, color: '#6b7280' }}>
              {user?.branch} · Section {user?.section}
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem' }}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 14px', borderRadius: 8, marginBottom: 4,
                fontSize: 14, fontWeight: isActive ? 600 : 500,
                color: isActive ? '#2563eb' : '#374151',
                background: isActive ? '#eff6ff' : 'transparent',
                transition: 'all 0.15s',
                textDecoration: 'none',
              })}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: '1rem 0.75rem', borderTop: '1px solid #e5e7eb' }}>
          <button
            onClick={handleLogout}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', borderRadius: 8,
              fontSize: 14, fontWeight: 500, color: '#dc2626',
              background: 'transparent', border: 'none', cursor: 'pointer',
              transition: 'background 0.15s',
            }}
            onMouseOver={e => e.currentTarget.style.background = '#fef2f2'}
            onMouseOut={e => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ fontSize: 18 }}>🚪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: 240, flex: 1, padding: '2rem', background: '#f9fafb', minHeight: '100vh' }}>
        {children}
      </main>
    </div>
  );
}
