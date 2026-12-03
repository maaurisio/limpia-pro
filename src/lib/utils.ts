export const money = (value: number, digits = 2) =>
  new Intl.NumberFormat('es-EC', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);

export const num = (value: number, digits = 0) =>
  new Intl.NumberFormat('es-EC', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

export const localDate = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const dateWithOffset = (days = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return localDate(d);
};

export const timeWithOffset = (minutesAgo: number) => new Date(Date.now() - minutesAgo * 60_000).toISOString();

export const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return localDate(d);
};

/** Inicio de semana (lunes) de la fecha indicada. */
export const startOfWeek = (date = localDate()) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return localDate(d);
};

export const shiftMonth = (month: string, delta: number) => {
  const [y, m] = month.split('-').map(Number);
  return localDate(new Date(y, m - 1 + delta, 1)).slice(0, 7);
};

export const formatDate = (value?: string, options?: Intl.DateTimeFormatOptions) => {
  if (value === '') return '—';
  const raw = value ?? new Date().toISOString();
  const d = new Date(raw.length === 10 ? `${raw}T12:00:00` : raw);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat('es-EC', options ?? { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
};

export const formatTime = (value?: string) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat('es-EC', { hour: '2-digit', minute: '2-digit', hour12: true }).format(d);
};

export const formatDateTime = (value?: string) =>
  value ? `${formatDate(value, { day: '2-digit', month: 'short' })} · ${formatTime(value)}` : '—';

export const elapsed = (start: string, end?: string) => {
  const minutes = Math.max(0, Math.round(((end ? new Date(end).getTime() : Date.now()) - new Date(start).getTime()) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

/** Imagen ficticia embebida para simular evidencia fotográfica (sin archivos reales). */
export const photoPlaceholder = (tone: 'before' | 'after' | 'check' = 'check') => {
  const colors =
    tone === 'after'
      ? ['#0d9488', '#5eead4']
      : tone === 'before'
        ? ['#b45309', '#fcd34d']
        : ['#0f766e', '#99f6e4'];
  const label = tone === 'after' ? 'EVIDENCIA DESPUES' : tone === 'before' ? 'EVIDENCIA ANTES' : 'FOTO ILUSTRATIVA';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="220" viewBox="0 0 360 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs><rect width="360" height="220" fill="url(#g)"/><g fill="none" stroke="#ffffff" stroke-opacity="0.6" stroke-width="3"><rect x="130" y="52" width="100" height="92" rx="10"/><path d="M150 52V38h60v14M160 96l14 14 30-32"/><path d="M60 180h240"/></g><text x="180" y="196" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" font-weight="bold" fill="#ffffff" letter-spacing="2">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

export const attendanceLabel = (a: { clockIn?: string; clockOut?: string; status: string }) => {
  if (a.status === 'justificada') return 'Justificada';
  if (a.status === 'incompleta') return 'Incompleta';
  if (a.clockIn && !a.clockOut) return 'En curso';
  if (a.clockIn && a.clockOut) return 'Completa';
  return 'Pendiente';
};
