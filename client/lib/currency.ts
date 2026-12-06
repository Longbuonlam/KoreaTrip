export type Currency = "JPY" | "KRW";

export const CURRENCIES: Currency[] = ["JPY", "KRW"];
export const DEFAULT_KRW_PER_JPY = 9.2;

export const CURRENCY_META: Record<Currency, { symbol: string; name: string; flag: string }> = {
  JPY: { symbol: "¥", name: "Japanese yen", flag: "🇯🇵" },
  KRW: { symbol: "₩", name: "Korean won", flag: "🇰🇷" },
};

export function convertAmount(
  amount: number,
  from: Currency,
  to: Currency,
  krwPerJpy: number,
): number {
  if (from === to) return amount;
  return from === "JPY" ? amount * krwPerJpy : amount / krwPerJpy;
}

const formatters: Record<Currency, Intl.NumberFormat> = {
  JPY: new Intl.NumberFormat("en-US", { style: "currency", currency: "JPY", maximumFractionDigits: 0 }),
  KRW: new Intl.NumberFormat("en-US", { style: "currency", currency: "KRW", maximumFractionDigits: 0 }),
};

export function formatMoney(amount: number, currency: Currency): string {
  return formatters[currency].format(Math.round(amount));
}
