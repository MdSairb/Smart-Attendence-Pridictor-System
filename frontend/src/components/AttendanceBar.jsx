import { getStatusColor } from '../utils/attendance';

export default function AttendanceBar({ percentage, minRequired = 75, status, height = 10 }) {
  const color = getStatusColor(status);
  const pct = Math.min(percentage, 100);

  return (
    <div style={{ width: '100%' }}>
      <div style={{
        position: 'relative',
        height,
        background: '#f3f4f6',
        borderRadius: height,
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: color,
          borderRadius: height,
          transition: 'width 0.5s ease',
        }} />
        {/* Min required marker */}
        <div style={{
          position: 'absolute',
          top: 0, bottom: 0,
          left: `${minRequired}%`,
          width: 2,
          background: '#374151',
          opacity: 0.4,
        }} />
      </div>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: 11, color: '#9ca3af', marginTop: 4,
      }}>
        <span>0%</span>
        <span style={{ color: '#374151', fontWeight: 600 }}>{minRequired}% min</span>
        <span>100%</span>
      </div>
    </div>
  );
}
