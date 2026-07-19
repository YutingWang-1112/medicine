import { EXPIRY_LABEL, EXPIRY_STYLE, formatExpiryDetail, getExpiryStatus } from "@/lib/expiry";

export default function ExpiryBadge({ expiryDate }: { expiryDate: string }) {
  const status = getExpiryStatus(expiryDate);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${EXPIRY_STYLE[status]}`}
    >
      {EXPIRY_LABEL[status]} · {formatExpiryDetail(expiryDate)}
    </span>
  );
}
