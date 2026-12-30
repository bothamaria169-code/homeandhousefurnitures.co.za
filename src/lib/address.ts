export const PROVINCES = [
  "Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", "Mpumalanga", "North West", "Northern Cape", "Western Cape",
];

/** Postal code ranges (inclusive) -> province. Prefills the field; shoppers can change it. */
const ranges: [number, number, string][] = [
  [1, 299, "Gauteng"], [300, 499, "North West"], [500, 999, "Limpopo"], [1000, 1399, "Mpumalanga"], [1400, 2199, "Gauteng"],
  [2200, 2499, "Mpumalanga"], [2500, 2899, "North West"], [2900, 4730, "KwaZulu-Natal"], [4731, 6499, "Eastern Cape"],
  [6500, 8099, "Western Cape"], [8100, 8999, "Northern Cape"], [9300, 9999, "Free State"],
];
export function provinceFromCode(code: string): string | null {
  if (!/^\d{4}$/.test(code)) return null;
  const n = Number(code);
  return ranges.find(([a, b]) => n >= a && n <= b)?.[2] ?? null;
}
