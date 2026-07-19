import Link from "next/link";
import type { Medication } from "@/lib/db";
import ExpiryBadge from "@/components/ExpiryBadge";

export default function MedicationCard({
  medication,
  memberName,
}: {
  medication: Medication;
  memberName?: string;
}) {
  return (
    <Link
      href={`/medication/${medication.id}`}
      className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm active:scale-[0.99] transition-transform"
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 flex items-center justify-center">
        {medication.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={medication.photo}
            alt={medication.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-2xl">💊</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-medium text-slate-900 truncate">{medication.name}</h3>
        </div>
        <p className="mt-0.5 truncate text-sm text-slate-500">
          {medication.purpose || medication.category}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-0.5">📍{medication.location}</span>
          <span>·</span>
          <span>{medication.category}</span>
          {memberName && (
            <>
              <span>·</span>
              <span className="inline-flex items-center gap-0.5">👤{memberName}</span>
            </>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <ExpiryBadge expiryDate={medication.expiryDate} />
          {medication.reminderEnabled && medication.reminderTimes.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-700">
              ⏰ {medication.reminderTimes.join(" / ")}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
