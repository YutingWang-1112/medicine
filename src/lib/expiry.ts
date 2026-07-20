import { daysBetween } from "./date.ts";

export type ExpiryStatus = "expired" | "soon" | "normal";

export function daysUntilExpiry(expiryDate: string, from: Date = new Date()): number {
  return daysBetween(expiryDate, from);
}

export function getExpiryStatus(expiryDate: string, from: Date = new Date()): ExpiryStatus {
  const days = daysUntilExpiry(expiryDate, from);
  if (days < 0) return "expired";
  if (days <= 30) return "soon";
  return "normal";
}

export const EXPIRY_LABEL: Record<ExpiryStatus, string> = {
  expired: "已过期",
  soon: "即将过期",
  normal: "在有效期内",
};

export const EXPIRY_STYLE: Record<ExpiryStatus, string> = {
  expired: "bg-red-100 text-red-700 border-red-200",
  soon: "bg-amber-100 text-amber-700 border-amber-200",
  normal: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export function formatExpiryDetail(expiryDate: string, from: Date = new Date()): string {
  const days = daysUntilExpiry(expiryDate, from);
  if (days < 0) return `${Math.abs(days)} 天前`;
  if (days === 0) return "今天到期";
  return `剩余 ${days} 天`;
}
