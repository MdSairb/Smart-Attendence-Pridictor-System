export const calcPercentage = (attended, total) => {
  if (total === 0) return 0;
  return parseFloat(((attended / total) * 100).toFixed(2));
};

export const getStatus = (pct, minRequired = 75) => {
  if (pct >= minRequired) return 'safe';
  if (pct >= minRequired - 10) return 'risk';
  return 'critical';
};

export const getStatusLabel = (status) => {
  const map = { safe: 'Safe', risk: 'At Risk', critical: 'Critical' };
  return map[status] || status;
};

export const calcClassesNeeded = (attended, total, minPct = 75) => {
  const pct = calcPercentage(attended, total);
  if (pct >= minPct) return 0;
  let needed = 0;
  while (((attended + needed) / (total + needed)) * 100 < minPct) needed++;
  return needed;
};

export const calcCanBunk = (attended, total, minPct = 75) => {
  let safe = 0;
  while (((attended) / (total + safe + 1)) * 100 >= minPct) safe++;
  return safe;
};

export const getStatusColor = (status) => {
  const map = { safe: '#16a34a', risk: '#d97706', critical: '#dc2626' };
  return map[status] || '#6b7280';
};

export const getAlertMessage = (pct, status, needed, minPct) => {
  if (status === 'safe') return `Your attendance is ${pct}%. You are safe!`;
  if (status === 'risk') return `At risk! You need to attend ${needed} more consecutive classes to reach ${minPct}%.`;
  return `Critical shortage! Attend ${needed} classes without missing any to recover.`;
};
