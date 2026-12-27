export const isEmail = (v: unknown): v is string =>
  typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export const isFilled = (v: unknown, min = 1): v is string =>
  typeof v === "string" && v.trim().length >= min;

export const isPhone = (v: unknown): v is string =>
  typeof v === "string" && v.replace(/[^\d]/g, "").length >= 7;

export const isISODate = (v: unknown): v is string =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export function makeRef(prefix: string) {
  const s = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${s}`;
}
