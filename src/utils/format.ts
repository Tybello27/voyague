export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
  AUD: "A$",
  CAD: "C$",
  INR: "₹",
};

export function money(amount: number, currency = "USD"): string {
  const sym = CURRENCY_SYMBOLS[currency] ?? "$";
  return `${sym}${amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, opts);
  } catch {
    return iso;
  }
}

export function fmtRange(start: string, end: string): string {
  const s = new Date(start);
  const e = new Date(end);
  const sameYear = s.getFullYear() === e.getFullYear();
  const sm = s.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const em = e.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  return sameYear ? `${sm} – ${em}` : `${sm}, ${s.getFullYear()} – ${em}`;
}

export function daysUntil(iso: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 86400000);
}

export function tripDuration(start: string, end: string): number {
  return Math.max(1, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000) + 1);
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
