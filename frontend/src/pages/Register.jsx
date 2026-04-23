import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '',
    rollNumber: '', section: '', branch: '',
    minAttendanceRequired: 75,
  });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #eff6ff 0%, #f9fafb 100%)',
      padding: '2rem',
    }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 56, height: 56, background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
            borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, margin: '0 auto 1rem',
          }}>📅</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#111827' }}>Create Account</h1>
          <p style={{ color: '#6b7280', marginTop: 6, fontSize: 14 }}>Join Smart Attendance Predictor</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" type="text" placeholder="Md Sarib" value={form.name} onChange={e => set('name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Roll Number</label>
                <input className="form-input" type="text" placeholder="2024-308-005" value={form.rollNumber} onChange={e => set('rollNumber', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>

            <div className="form-group">
              <label className="form-label">Password *</label>
              <input className="form-input" type="password" placeholder="Min. 6 characters" value={form.password} onChange={e => set('password', e.target.value)} required />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Branch</label>
                <input className="form-input" type="text" placeholder="BTCSE" value={form.branch} onChange={e => set('branch', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Section</label>
                <input className="form-input" type="text" placeholder="E" value={form.section} onChange={e => set('section', e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Minimum Attendance Required (%)</label>
              <input className="form-input" type="number" min="50" max="100" value={form.minAttendanceRequired} onChange={e => set('minAttendanceRequired', parseInt(e.target.value))} />
            </div>

            <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 14, color: '#6b7280', marginTop: '1.5rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#2563eb', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
