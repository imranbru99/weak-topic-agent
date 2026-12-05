export function todayStamp() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function addDays(base: Date, days: number) {
  const next = new Date(base.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

export function isoDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

export function parseDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;
  if (isoDate(date) !== value) return null;
  return date;
}

export function monthKey(value: Date) {
  return isoDate(value).slice(0, 7);
}

export function monthRange(key: string) {
  if (!/^\d{4}-\d{2}$/.test(key)) return null;
  const start = parseDay(`${key}-01`);
  if (!start) return null;
  const end = new Date(start.getTime());
  end.setUTCMonth(end.getUTCMonth() + 1);
  return { start, end };
}
