export function localDateString(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function dateParts(dateStr: string): [number, number, number] {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) throw new Error(`无效日期:${dateStr}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function localDateDayNumber(d: Date): number {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateParts(dateStr);
  return new Date(year, month - 1, day);
}

export function daysBetween(dateStr: string, from: Date = new Date()): number {
  const [year, month, day] = dateParts(dateStr);
  const targetDayNumber = Math.floor(Date.UTC(year, month - 1, day) / DAY_MS);
  return targetDayNumber - localDateDayNumber(from);
}
