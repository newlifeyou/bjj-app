// Dates are stored as 'YYYY-MM-DD' strings in local time.

const pad = (n: number) => String(n).padStart(2, '0');

export function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function todayKey(): string {
  return toKey(new Date());
}

export function isValidKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const d = fromKey(key);
  return toKey(d) === key;
}

export function dotted(key: string): string {
  return key.replace(/-/g, '.');
}

const DOW = ['일', '월', '화', '수', '목', '금', '토'];

export function dayOfWeek(key: string): string {
  return DOW[fromKey(key).getDay()];
}

export function prettyDate(key: string): string {
  const d = fromKey(key);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`;
}

/**
 * Human span between two dates, e.g. "1년 2개월", "5개월", "12일".
 * `ordinal` counts the first day as day 1 (for "N일째").
 */
export function spanLabel(fromK: string, toK: string, ordinal = true): string {
  const a = fromKey(fromK);
  const b = fromKey(toK);
  const days = Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000));
  let months = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  if (b.getDate() < a.getDate()) months -= 1;
  if (months < 1) return `${ordinal ? days + 1 : days}일`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y ? `${y}년` : '', m ? `${m}개월` : ''].filter(Boolean).join(' ');
}
