import type { CalEvent } from "./store";

// Festivos nacionales y de Asturias de fecha fija (MM-DD).
const FIXED_HOLIDAYS = ["01-01", "01-06", "05-01", "08-15", "09-08", "10-12", "11-01", "12-06", "12-08", "12-25"];

function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451), month = Math.floor((h + l - 7 * m + 114) / 31);
  return new Date(y, month - 1, ((h + l - 7 * m + 114) % 31) + 1);
}
export function iso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function parseIso(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1);
}
export function isHoliday(date: string) {
  if (FIXED_HOLIDAYS.includes(date.slice(5))) return true;
  const e = easter(Number(date.slice(0, 4)));
  return [-3, -2].some((off) => iso(new Date(e.getFullYear(), e.getMonth(), e.getDate() + off)) === date);
}

export function eventsOn(date: string, events: CalEvent[], recurring: Record<string, CalEvent | null>): CalEvent[] {
  const out = events.filter((e) => e.date === date);
  const override = recurring[date];
  if (override) out.push(override);
  return out.sort((a, b) => a.time.localeCompare(b.time));
}
