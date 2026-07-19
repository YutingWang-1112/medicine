export type ExpiryStatus = "expired" | "soon" | "normal";

const DAY_MS = 24 * 60 * 60 * 1000;

function todayStart(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

export function daysUntilExpiry(expiryDate: string): number {
  const target = new Date(expiryDate).getTime();
  return Math.ceil((target - todayStart()) / DAY_MS);
}

export function getExpiryStatus(expiryDate: string): ExpiryStatus {
  const days = daysUntilExpiry(expiryDate);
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

export function formatExpiryDetail(expiryDate: string): string {
  const days = daysUntilExpiry(expiryDate);
  if (days < 0) return `${Math.abs(days)} 天前`;
  if (days === 0) return "今天到期";
  return `剩余 ${days} 天`;
}
