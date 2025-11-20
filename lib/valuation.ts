export type Condition = "Dåligt" | "OK" | "Bra" | "Mycket bra";
export const BASE_TABLE: Record<string, number> = { Hjullastare: 900000, Grävmaskin: 1100000, Truck: 250000, Traktor: 600000, Bandgrävare: 1200000, Dumper: 1500000 };
export function estimatePrice(params: { type: string; brand: string; model: string; year: number; hours: number; condition: Condition; extras: string[]; }) {
  const { type, brand, year, hours, condition, extras } = params;
  if (!type || !year || !BASE_TABLE[type]) return { low: 0, mid: 0, high: 0 };
  const base = BASE_TABLE[type]; const currentYear = new Date().getFullYear(); const age = Math.max(0, currentYear - year);
  const ageFactor = age <= 2 ? 0.9 : Math.pow(1 - 0.08, age);
  const expected = Math.max(1, age) * 900; const hourRatio = hours && expected ? expected / Math.max(1, hours) : 1;
  const hourFactor = Math.min(1.2, Math.max(0.75, 0.9 * hourRatio));
  const brandPremium = /volvo|liebherr|jcb|cat|caterpillar|komatsu/i.test(brand) ? 1.06 : 1;
  const condMap: Record<Condition, number> = { "Dåligt": 0.8, "OK": 0.92, "Bra": 1.02, "Mycket bra": 1.1 };
  const extrasFactor = 1 + Math.min(0.12, (extras?.length || 0) * 0.02);
  const mid = Math.round(base * ageFactor * hourFactor * condMap[condition] * extrasFactor * brandPremium);
  return { low: Math.round(mid * 0.9), mid, high: Math.round(mid * 1.12) };
}