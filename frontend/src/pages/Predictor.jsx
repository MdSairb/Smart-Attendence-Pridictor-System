import { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import AttendanceBar from '../components/AttendanceBar';
import {
  calcPercentage, getStatus, getStatusLabel, getStatusColor,
  calcClassesNeeded, calcCanBunk,
} from '../utils/attendance';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function Predictor() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick calculator state (standalone, no subject needed)
  const [calc, setCalc] = useState({ total: 80, attended: 58, minPct: 75 });
  const [upcoming, setUpcoming] = useState(20);
  const [planAttend, setPlanAttend] = useState(20);

  // Subject-wise predictor
  const [selectedSubject, setSelectedSubject] = useState('');
  const [subjectUpcoming, setSubjectUpcoming] = useState(10);
  const [subjectPlan, setSubjectPlan] = useState(10);

  const minPct = user?.minAttendanceRequired || 75;

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/subjects');
        setSubjects(res.data.subjects);
        if (res.data.subjects.length > 0) setSelectedSubject(res.data.subjects[0].id);
      } catch {
        toast.error('Failed to load subjects');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  // Quick calculator derived values
  const currentPct = calcPercentage(calc.attended, calc.total);
  const currentStatus = getStatus(currentPct, calc.minPct);

  const futureTotal = calc.total + upcoming;
  const futureAttended = calc.attended + Math.min(planAttend, upcoming);
  const futurePct = calcPercentage(futureAttended, futureTotal);
  const futureStatus = getStatus(futurePct, calc.minPct);
  const futureNeeded = calcClassesNeeded(futureAttended, futureTotal, calc.minPct);
  const futureBunk = futureStatus === 'safe' ? calcCanBunk(futureAttended, futureTotal, calc.minPct) : 0;

  // Min to attend from upcoming to be safe
  let minToAttendForSafe = 0;
  for (let i = 0; i <= upcoming; i++) {
    const testPct = calcPercentage(calc.attended + i, calc.total + upcoming);
    if (testPct >= calc.minPct) { minToAttendForSafe = i; break; }
    minToAttendForSafe = upcoming;
  }

  // Build projection chart data (0 to upcoming classes)
  const chartLabels = Array.from({ length: upcoming + 1 }, (_, i) => `+${i}`);
  const chartData = chartLabels.map((_, i) => {
    return parseFloat(calcPercentage(calc.attended + i, calc.total + i).toFixed(2));
  });

  const lineData = {
    labels: chartLabels,
    datasets: [
      {
        label: 'If you attend all',
        data: chartData,
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37,99,235,0.08)',
        fill: true,
        tension: 0.3,
        pointRadius: 0,
      },
      {
        label: `Min required (${calc.minPct}%)`,
        data: chartLabels.map(() => calc.minPct),
        borderColor: '#dc2626',
        borderDash: [6, 3],
        borderWidth: 1.5,
        pointRadius: 0,
        fill: false,
      },
    ],
  };

  // Subject predictor
  const selectedSub = subjects.find(s => s.id === selectedSubject);
  let subFuturePct = 0, subFutureStatus = 'safe', subFutureNeeded = 0;
  if (selectedSub) {
    const newTotal = selectedSub.totalClasses + subjectUpcoming;
    const newAttended = selectedSub.attendedClasses + Math.min(subjectPlan, subjectUpcoming);
    subFuturePct = calcPercentage(newAttended, newTotal);
    subFutureStatus = getStatus(subFuturePct, selectedSub.minRequired);
    subFutureNeeded = calcClassesNeeded(newAttended, newTotal, selectedSub.minRequired);
  }

  if (loading) return <div className="spinner" />;

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#111827' }}>Attendance Predictor 🔮</h1>
        <p style={{ color: '#6b7280', fontSize: 14, marginTop: 4 }}>Simulate future scenarios and plan your attendance</p>
      </div>

      {/* Quick Calculator */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: '1.25rem' }}>Quick Calculator</h3>

        <div className="grid-3" style={{ marginBottom: '1.25rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Total Classes</label>
            <input className="form-input" type="number" min="0" value={calc.total}
              onChange={e => setCalc(c => ({ ...c, total: parseInt(e.target.value) || 0 }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Classes Attended</label>
            <input className="form-input" type="number" min="0" value={calc.attended}
              onChange={e => setCalc(c => ({ ...c, attended: parseInt(e.target.value) || 0 }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Min Required %</label>
            <input className="form-input" type="number" min="0" max="100" value={calc.minPct}
              onChange={e => setCalc(c => ({ ...c, minPct: parseInt(e.target.value) || 75 }))} />
          </div>
        </div>

        <div style={{ marginBottom: '1.25rem' }}>
          <AttendanceBar percentage={currentPct} minRequired={calc.minPct} status={currentStatus} height={12} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: getStatusColor(currentStatus) }}>
              Current: {currentPct}% — {getStatusLabel(currentStatus)}
            </span>
            {currentStatus !== 'safe' && (
              <span style={{ fontSize: 13, color: '#dc2626' }}>
                Need {calcClassesNeeded(calc.attended, calc.total, calc.minPct)} more classes
              </span>
            )}
            {currentStatus === 'safe' && (
              <span style={{ fontSize: 13, color: '#16a34a' }}>
                Can bunk {calcCanBunk(calc.attended, calc.total, calc.minPct)} classes
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Future Predictor */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: '1.25rem' }}>Future Scenario Predictor</h3>

        <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
          <div>
            <label className="form-label">Upcoming classes: <strong>{upcoming}</strong></label>
            <input type="range" min="0" max="60" value={upcoming} step="1"
              onChange={e => { setUpcoming(parseInt(e.target.value)); if (planAttend > parseInt(e.target.value)) setPlanAttend(parseInt(e.target.value)); }}
              style={{ width: '100%', accentColor: '#2563eb' }} />
          </div>
          <div>
            <label className="form-label">Plan to attend: <strong>{planAttend}</strong></label>
            <input type="range" min="0" max={upcoming} value={planAttend} step="1"
              onChange={e => setPlanAttend(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: '#16a34a' }} />
          </div>
        </div>

        <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
          <StatCard label="Future %" value={`${futurePct}%`} color={getStatusColor(futureStatus)} icon="📈" />
          <StatCard label="Future Status" value={getStatusLabel(futureStatus)} color={getStatusColor(futureStatus)} icon={futureStatus === 'safe' ? '🟢' : futureStatus === 'risk' ? '🟡' : '🔴'} />
          <StatCard label={futureStatus === 'safe' ? 'Can Bunk' : 'Still Need'} value={futureStatus === 'safe' ? futureBunk : futureNeeded} color={futureStatus === 'safe' ? '#16a34a' : '#dc2626'} icon={futureStatus === 'safe' ? '🛌' : '⚠️'} />
          <StatCard label="Min to attend" value={minToAttendForSafe} sub={`of ${upcoming} upcoming`} color="#d97706" icon="🎯" />
        </div>

        {/* Future progress bar */}
        <div style={{ marginBottom: '1rem' }}>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>After attending {planAttend} of {upcoming} upcoming classes:</p>
          <AttendanceBar percentage={futurePct} minRequired={calc.minPct} status={futureStatus} height={12} />
        </div>

        <div className={`alert alert-${futureStatus}`}>
          {futureStatus === 'safe'
            ? `✅ You'll be safe at ${futurePct}% after attending ${planAttend} of ${upcoming} upcoming classes. You can bunk ${futureBunk} more.`
            : futureStatus === 'risk'
            ? `⚠️ You'll be at risk (${futurePct}%). You still need ${futureNeeded} more classes to recover.`
            : `🚨 Still critical at ${futurePct}%. Even after ${planAttend} classes, you need ${futureNeeded} more.`}
        </div>
      </div>

      {/* Projection Chart */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: '1.25rem' }}>
          Attendance Projection (if you attend all upcoming classes)
        </h3>
        <div style={{ height: 240 }}>
          <Line
            data={lineData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: true, position: 'top', labels: { font: { size: 12 } } },
                tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${c.parsed.y}%` } },
              },
              scales: {
                y: { min: 0, max: 100, ticks: { callback: v => v + '%' }, grid: { color: '#f3f4f6' } },
                x: { ticks: { maxTicksLimit: 10 }, grid: { display: false } },
              },
            }}
          />
        </div>
      </div>

      {/* Subject-wise predictor */}
      {subjects.length > 0 && (
        <div className="card">
          <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: '1.25rem' }}>Subject-wise Predictor</h3>

          <div className="form-group">
            <label className="form-label">Select Subject</label>
            <select className="form-input" value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name} — {s.attendancePercentage}%</option>
              ))}
            </select>
          </div>

          {selectedSub && (
            <>
              <div className="grid-2" style={{ marginBottom: '1rem' }}>
                <div>
                  <label className="form-label">Upcoming classes: <strong>{subjectUpcoming}</strong></label>
                  <input type="range" min="0" max="40" value={subjectUpcoming} step="1"
                    onChange={e => { setSubjectUpcoming(parseInt(e.target.value)); if (subjectPlan > parseInt(e.target.value)) setSubjectPlan(parseInt(e.target.value)); }}
                    style={{ width: '100%', accentColor: '#2563eb' }} />
                </div>
                <div>
                  <label className="form-label">Plan to attend: <strong>{subjectPlan}</strong></label>
                  <input type="range" min="0" max={subjectUpcoming} value={subjectPlan} step="1"
                    onChange={e => setSubjectPlan(parseInt(e.target.value))}
                    style={{ width: '100%', accentColor: '#16a34a' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Current</div>
                  <div style={{ fontWeight: 700, fontSize: 18, color: getStatusColor(selectedSub.status) }}>
                    {selectedSub.attendancePercentage}%
                  </div>
                </div>
                <div style={{ fontSize: 20, color: '#d1d5db', alignSelf: 'center' }}>→</div>
                <div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Predicted</div>
                  <div style={{ fontWeight: 700, fontSize: 18, color: getStatusColor(subFutureStatus) }}>
                    {subFuturePct}%
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>Status</div>
                  <span className={`badge badge-${subFutureStatus}`}>{getStatusLabel(subFutureStatus)}</span>
                </div>
              </div>

              <AttendanceBar percentage={subFuturePct} minRequired={selectedSub.minRequired} status={subFutureStatus} />

              <div className={`alert alert-${subFutureStatus}`} style={{ marginTop: '1rem' }}>
                {subFutureStatus === 'safe'
                  ? `✅ ${selectedSub.name} will be safe at ${subFuturePct}%`
                  : `⚠️ ${selectedSub.name} will be at ${subFuturePct}% — need ${subFutureNeeded} more classes`}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
