export const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
export const getFirstDay    = (y, m) => new Date(y, m, 1).getDay();
export const toDate         = (y, m, d) => new Date(y, m, d);
export const dayKey         = (y, m, d) => `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
export const monthKey       = (y, m) => `${y}-${m}`;

export function getISOWeek(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

export function getWeekRows(year, month) {
  const first = getFirstDay(year, month);
  const days  = getDaysInMonth(year, month);
  const rows  = [];
  let day = 1 - first;
  while (day <= days) {
    const row = [];
    for (let col = 0; col < 7; col++) {
      row.push(day > 0 && day <= days ? day : null);
      day++;
    }
    rows.push(row);
  }
  return rows;
}

export function getMoonPhase(year, month, day) {
  // Simplified moon phase (0-7: New, Waxing Crescent, First Quarter, Waxing Gibbous, Full, Waning Gibbous, Last Quarter, Waning Crescent)
  const date = new Date(year, month, day);
  const knownNew = new Date(2000, 0, 6);
  const diff = (date - knownNew) / (1000 * 60 * 60 * 24);
  const cycle = 29.53058867;
  const phase = ((diff % cycle) + cycle) % cycle;
  return Math.floor(phase / (cycle / 8));
}

export const MOON_SYMBOLS = ["🌑","🌒","🌓","🌔","🌕","🌖","🌗","🌘"];

export function formatDateRange(start, end, MONTHS) {
  if (!start) return null;
  const sm = MONTHS[start.m].slice(0, 3);
  if (!end) return `${sm} ${start.d}, ${start.y}`;
  const em = MONTHS[end.m].slice(0, 3);
  if (start.y === end.y && start.m === end.m)
    return `${sm} ${start.d} – ${end.d}, ${start.y}`;
  if (start.y === end.y)
    return `${sm} ${start.d} – ${em} ${end.d}, ${start.y}`;
  return `${sm} ${start.d}, ${start.y} – ${em} ${end.d}, ${end.y}`;
}

export function nightsBetween(start, end) {
  if (!start || !end) return 0;
  const s = toDate(start.y, start.m, start.d);
  const e = toDate(end.y, end.m, end.d);
  return Math.max(0, Math.round((e - s) / 86400000));
}

export function isDateInRange(y, m, d, start, end) {
  if (!start) return false;
  const cur = toDate(y, m, d);
  const s   = toDate(start.y, start.m, start.d);
  const e   = end ? toDate(end.y, end.m, end.d) : null;
  if (+cur === +s) return 'start';
  if (e) {
    if (+cur === +e) return 'end';
    if (cur > s && cur < e) return 'in';
  }
  return false;
}

export function isDateHoverRange(y, m, d, start, hov) {
  if (!start || !hov) return false;
  const cur = toDate(y, m, d);
  const s   = toDate(start.y, start.m, start.d);
  const h   = toDate(hov.y, hov.m, hov.d);
  if (h <= s) return false;
  if (+cur === +h) return 'hover-end';
  if (cur > s && cur < h) return 'hover-in';
  return false;
}
