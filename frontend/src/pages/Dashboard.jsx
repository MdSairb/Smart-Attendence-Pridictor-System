import { useState, useEffect } from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, Title,
} from 'chart.js';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import AttendanceBar from '../components/AttendanceBar';
import { getStatusColor, getStatusLabel } from '../utils/attendance';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/attendance/summary');
        setSummary(res.data);
      } catch {
        setSummary(null);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <div className="spinner" />;

  const overall = summary?.overall;
  const subjects = summary?.subjects || [];
  const minRequired = user?.minAttendanceRequired || 75;

  const donutData = {
    labels: ['Attended', 'Missed'],
    datasets: [{
      data: [overall?.attendedClasses || 0, overall?.missedClasses || 0],
      backgroundColor: ['#2563eb', '#fee2e2'],
      borderWidth: 0,
    }],
  };

  const barData = {
    labels: subjects.map(s => s.name),
    datasets: [{
      label: 'Attendance %',
      data: subjects.map(s => s.attendancePercentage),
      backgroundColor: subjects.map(s => getStatusColor(s.status)),
      borderRadius: 6,
    }],
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827' }}>
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: '#6b7280', marginTop: 4, fontSize: 14 }}>
          {user?.rollNumber && `${user.rollNumber} · `}{user?.branch} · Section {user?.section}
        </p>
      </div>

      {/* Overall stats */}
      {overall ? (
        <>
          <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
            <StatCard
              label="Overall Attendance"
              value={`${overall.attendancePercentage}%`}
              sub={`Min required: ${minRequired}%`}
              color={getStatusColor(overall.status)}
              icon="📊"
            />
            <StatCard
              label="Classes Attended"
              value={overall.attendedClasses}
              sub={`Out of ${overall.totalClasses} total`}
              color="#2563eb"
              icon="✅"
            />
            <StatCard
              label={overall.status === 'safe' ? 'Can Bunk' : 'Classes Needed'}
              value={overall.status === 'safe' ? overall.canBunk : overall.classesNeeded}
              sub={overall.status === 'safe' ? 'before dropping below min' : 'to reach minimum'}
              color={overall.status === 'safe' ? '#16a34a' : '#dc2626'}
              icon={overall.status === 'safe' ? '🛌' : '⚠️'}
            />
            <StatCard
              label="Status"
              value={getStatusLabel(overall.status)}
              sub={`${subjects.length} subject${subjects.length !== 1 ? 's' : ''} tracked`}
              color={getStatusColor(overall.status)}
              icon={overall.status === 'safe' ? '🟢' : overall.status === 'risk' ? '🟡' : '🔴'}
            />
          </div>

          {/* Alert */}
          {overall.status !== 'safe' && (
            <div className={`alert alert-${overall.status}`} style={{ marginBottom: '1.5rem' }}>
              {overall.status === 'risk'
                ? `⚠️ You are at risk! Attend ${overall.classesNeeded} more classes to reach ${minRequired}%.`
                : `🚨 Critical! You must attend ${overall.classesNeeded} consecutive classes without missing any.`}
            </div>
          )}

          {/* Overall progress bar */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: '#6b7280', marginBottom: '1rem' }}>
              OVERALL ATTENDANCE PROGRESS
            </h3>
            <AttendanceBar
              percentage={overall.attendancePercentage}
              minRequired={minRequired}
              status={overall.status}
              height={14}
            />
          </div>

          {/* Charts */}
          <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
            <div className="card">
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#6b7280', marginBottom: '1rem' }}>
                ATTENDANCE BREAKDOWN
              </h3>
              <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Doughnut
                  data={donutData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                      legend: { display: true, position: 'bottom' },
                    },
                  }}
                />
              </div>
            </div>

            <div className="card">
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#6b7280', marginBottom: '1rem' }}>
                SUBJECT-WISE COMPARISON
              </h3>
              {subjects.length > 0 ? (
                <div style={{ height: 220 }}>
                  <Bar
                    data={barData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: {
                        y: { min: 0, max: 100, ticks: { callback: v => v + '%' }, grid: { color: '#f3f4f6' } },
                        x: { grid: { display: false } },
                      },
                    }}
                  />
                </div>
              ) : (
                <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 14 }}>
                  Add subjects to see comparison
                </div>
              )}
            </div>
          </div>

          {/* Subject-wise list */}
          {subjects.length > 0 && (
            <div className="card">
              <h3 style={{ fontSize: 14, fontWeight: 600, color: '#6b7280', marginBottom: '1rem' }}>
                SUBJECT-WISE ATTENDANCE
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {subjects.map(s => (
                  <div key={s.id} style={{ paddingBottom: 16, borderBottom: '1px solid #f3f4f6' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</span>
                        {s.code && <span style={{ fontSize: 12, color: '#9ca3af', marginLeft: 8 }}>{s.code}</span>}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, color: getStatusColor(s.status) }}>
                          {s.attendancePercentage}%
                        </span>
                        <span className={`badge badge-${s.status}`}>{getStatusLabel(s.status)}</span>
                      </div>
                    </div>
                    <AttendanceBar percentage={s.attendancePercentage} minRequired={minRequired} status={s.status} />
                    <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>
                      {s.attendedClasses}/{s.totalClasses} classes ·{' '}
                      {s.status === 'safe'
                        ? `Can skip ${s.canBunk} more`
                        : `Need ${s.classesNeeded} more to recover`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: 48, marginBottom: '1rem' }}>📚</div>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No data yet</h2>
          <p style={{ color: '#6b7280', fontSize: 14 }}>
            Go to <strong>Subjects</strong> to add your subjects and start tracking.
          </p>
        </div>
      )}
    </div>
  );
}
