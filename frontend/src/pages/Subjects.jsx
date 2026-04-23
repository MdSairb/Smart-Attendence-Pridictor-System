import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import AttendanceBar from '../components/AttendanceBar';
import { getStatusColor, getStatusLabel } from '../utils/attendance';
import toast from 'react-hot-toast';

const emptyForm = { name: '', code: '', totalClasses: '', attendedClasses: '', minRequired: 75 };

export default function Subjects() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [logsSubject, setLogsSubject] = useState(null);
  const [logs, setLogs] = useState([]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const fetchSubjects = async () => {
    try {
      const res = await api.get('/subjects');
      setSubjects(res.data.subjects);
    } catch {
      toast.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSubjects(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (parseInt(form.attendedClasses) > parseInt(form.totalClasses)) {
      toast.error('Attended classes cannot exceed total classes');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await api.put(`/subjects/${editId}`, form);
        toast.success('Subject updated');
      } else {
        await api.post('/subjects', form);
        toast.success('Subject added');
      }
      setForm({ ...emptyForm, minRequired: user?.minAttendanceRequired || 75 });
      setEditId(null);
      setShowForm(false);
      fetchSubjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save subject');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (s) => {
    setForm({
      name: s.name, code: s.code || '',
      totalClasses: s.totalClasses, attendedClasses: s.attendedClasses,
      minRequired: s.minRequired,
    });
    setEditId(s.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/subjects/${id}`);
      toast.success('Subject deleted');
      fetchSubjects();
    } catch {
      toast.error('Failed to delete subject');
    }
  };

  const handleMark = async (subjectId, status) => {
    try {
      await api.post(`/subjects/${subjectId}/mark`, { status });
      toast.success(`Marked as ${status}`);
      fetchSubjects();
    } catch {
      toast.error('Failed to mark attendance');
    }
  };

  const handleViewLogs = async (subject) => {
    setLogsSubject(subject);
    try {
      const res = await api.get(`/subjects/${subject.id}/logs`);
      setLogs(res.data.logs);
    } catch {
      toast.error('Failed to load logs');
    }
  };

  const cancelForm = () => {
    setForm({ ...emptyForm, minRequired: user?.minAttendanceRequired || 75 });
    setEditId(null);
    setShowForm(false);
  };

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827' }}>Subjects</h1>
          <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4 }}>Manage your subjects and mark daily attendance</p>
        </div>
        {!showForm && (
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            + Add Subject
          </button>
        )}
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: '1.5rem', borderColor: '#2563eb', borderWidth: 1.5 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: '1.25rem', color: '#111827' }}>
            {editId ? 'Edit Subject' : 'Add New Subject'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Subject Name *</label>
                <input className="form-input" type="text" placeholder="e.g. Data Structures" value={form.name} onChange={e => set('name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Subject Code</label>
                <input className="form-input" type="text" placeholder="e.g. CS301" value={form.code} onChange={e => set('code', e.target.value)} />
              </div>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Total Classes Held *</label>
                <input className="form-input" type="number" min="0" placeholder="80" value={form.totalClasses} onChange={e => set('totalClasses', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Classes Attended *</label>
                <input className="form-input" type="number" min="0" placeholder="60" value={form.attendedClasses} onChange={e => set('attendedClasses', e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Minimum Required % (default: {user?.minAttendanceRequired || 75}%)</label>
              <input className="form-input" type="number" min="0" max="100" value={form.minRequired} onChange={e => set('minRequired', parseInt(e.target.value))} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? 'Saving...' : editId ? 'Update Subject' : 'Add Subject'}
              </button>
              <button className="btn btn-outline" type="button" onClick={cancelForm}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Subjects List */}
      {subjects.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: 48, marginBottom: '1rem' }}>📚</div>
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>No subjects yet</h2>
          <p style={{ color: '#6b7280', fontSize: 14, marginTop: 8 }}>Click "Add Subject" to get started.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {subjects.map(s => (
            <div key={s.id} className="card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 16 }}>{s.name}</span>
                    {s.code && <span style={{ fontSize: 12, color: '#9ca3af', background: '#f3f4f6', padding: '2px 8px', borderRadius: 4 }}>{s.code}</span>}
                    <span className={`badge badge-${s.status}`}>{getStatusLabel(s.status)}</span>
                  </div>
                  <div style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
                    {s.attendedClasses} attended / {s.totalClasses} total classes
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: getStatusColor(s.status) }}>
                    {s.attendancePercentage}%
                  </div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>
                    {s.status === 'safe' ? `Can skip ${s.canBunk} more` : `Need ${s.classesNeeded} more`}
                  </div>
                </div>
              </div>

              <div style={{ margin: '1rem 0' }}>
                <AttendanceBar percentage={s.attendancePercentage} minRequired={s.minRequired} status={s.status} />
              </div>

              {/* Quick mark buttons */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 500 }}>Mark today:</span>
                <button
                  className="btn btn-sm"
                  style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', fontWeight: 600 }}
                  onClick={() => handleMark(s.id, 'present')}
                >
                  ✓ Present
                </button>
                <button
                  className="btn btn-sm"
                  style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', fontWeight: 600 }}
                  onClick={() => handleMark(s.id, 'absent')}
                >
                  ✗ Absent
                </button>

                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                  <button className="btn btn-outline btn-sm" onClick={() => handleViewLogs(s)}>
                    📋 Logs
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => handleEdit(s)}>
                    ✏️ Edit
                  </button>
                  <button className="btn btn-sm" style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
                    onClick={() => handleDelete(s.id, s.name)}>
                    🗑️
                  </button>
                </div>
              </div>

              {/* Alert for risky subjects */}
              {s.status !== 'safe' && (
                <div className={`alert alert-${s.status}`} style={{ marginTop: '1rem' }}>
                  {s.status === 'risk'
                    ? `⚠️ At risk! Attend ${s.classesNeeded} more consecutive classes to recover.`
                    : `🚨 Critical! You need ${s.classesNeeded} consecutive classes without any absence.`}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Logs Modal */}
      {logsSubject && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '1rem',
        }}>
          <div style={{
            background: 'white', borderRadius: 14, padding: '1.5rem',
            width: '100%', maxWidth: 480, maxHeight: '80vh',
            display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontWeight: 700 }}>📋 {logsSubject.name} — Attendance Log</h3>
              <button onClick={() => setLogsSubject(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#6b7280' }}>✕</button>
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {logs.length === 0 ? (
                <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem', fontSize: 14 }}>No logs yet. Mark attendance using the Present/Absent buttons.</p>
              ) : (
                logs.map(log => (
                  <div key={log._id} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '10px 0', borderBottom: '1px solid #f3f4f6',
                  }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{new Date(log.date).toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</div>
                      {log.note && <div style={{ fontSize: 12, color: '#9ca3af' }}>{log.note}</div>}
                    </div>
                    <span className={`badge badge-${log.status === 'present' ? 'safe' : 'critical'}`}>
                      {log.status === 'present' ? '✓ Present' : '✗ Absent'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
