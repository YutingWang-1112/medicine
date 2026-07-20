"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db, NO_MEMBER } from "@/lib/db";
import { getExpiryStatus } from "@/lib/expiry";
import { localDateString, daysBetween } from "@/lib/date";
import { buildTodayDoseItems, clearDoseStatus, getDoseProgress, setDoseStatus } from "@/lib/reminders";
import MedicationCard from "@/components/MedicationCard";

export default function TodoPage() {
  const today = localDateString();
  const [busySlots, setBusySlots] = useState<Set<string>>(() => new Set());

  const medications = useLiveQuery(
    () => db.medications.filter((m) => !m.archived).toArray(),
    [],
  );
  const todayLogs = useLiveQuery(() => db.doseLogs.where("date").equals(today).toArray(), [today]);
  const visits = useLiveQuery(() => db.medicalVisits.toArray(), []);
  const members = useLiveQuery(() => db.familyMembers.toArray(), []);

  const memberNames = useMemo(() => {
    const map = new Map<string, string>();
    (members ?? []).forEach((m) => map.set(m.id, m.name));
    return map;
  }, [members]);

  const doseItems = useMemo(
    () => buildTodayDoseItems(medications ?? [], todayLogs ?? []),
    [medications, todayLogs],
  );
  const doseProgress = useMemo(() => getDoseProgress(doseItems), [doseItems]);

  async function updateDose(
    medicationId: string,
    time: string,
    status?: "taken" | "skipped",
  ) {
    const slot = `${medicationId}-${time}`;
    if (busySlots.has(slot)) return;
    setBusySlots((current) => new Set(current).add(slot));
    try {
      if (status) await setDoseStatus(medicationId, today, time, status);
      else await clearDoseStatus(medicationId, today, time);
    } finally {
      setBusySlots((current) => {
        const next = new Set(current);
        next.delete(slot);
        return next;
      });
    }
  }

  const followUps = useMemo(() => {
    return (visits ?? [])
      .filter((v) => v.followUpDate)
      .map((v) => ({ visit: v, days: daysBetween(v.followUpDate!) }))
      .filter((v) => v.days <= 30)
      .sort((a, b) => a.days - b.days);
  }, [visits]);

  const { expired, soon } = useMemo(() => {
    const active = medications ?? [];
    const sorted = [...active].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
    return {
      expired: sorted.filter((m) => getExpiryStatus(m.expiryDate) === "expired"),
      soon: sorted.filter((m) => getExpiryStatus(m.expiryDate) === "soon"),
    };
  }, [medications]);

  const nothingToShow =
    doseItems.length === 0 && followUps.length === 0 && expired.length === 0 && soon.length === 0;

  return (
    <div className="px-4 pt-6 pb-4">
      <h1 className="text-xl font-semibold text-slate-900">待办</h1>
      <p className="mt-1 text-sm text-slate-400">今天该吃的药、快到的复查、需要清理的过期药</p>

      {nothingToShow && (
        <p className="mt-10 text-center text-sm text-slate-400">今天没有待办事项 🎉</p>
      )}

      {doseItems.length > 0 && (
        <section className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-sky-700">今日服药 · {today}</h2>
            <span className="text-xs text-slate-500">
              已完成 {doseProgress.taken + doseProgress.skipped}/{doseProgress.total}
            </span>
          </div>
          <div className="mb-3 h-2 overflow-hidden rounded-full bg-slate-200" aria-label={`今日服药完成 ${doseProgress.taken + doseProgress.skipped}/${doseProgress.total}`}>
            <div
              className="h-full rounded-full bg-teal-500 transition-all"
              style={{ width: `${((doseProgress.taken + doseProgress.skipped) / doseProgress.total) * 100}%` }}
            />
          </div>
          <div className="flex flex-col gap-2">
            {doseItems.map((item) => (
              <div
                key={`${item.medication.id}-${item.time}`}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3"
              >
                {(() => {
                  const slot = `${item.medication.id}-${item.time}`;
                  const busy = busySlots.has(slot);
                  return <>
                <span className="w-14 shrink-0 text-center font-mono text-sm text-slate-600">
                  {item.time}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{item.medication.name}</p>
                  <p className="truncate text-xs text-slate-400">
                    {item.medication.memberId !== NO_MEMBER &&
                      `${memberNames.get(item.medication.memberId) ?? ""} · `}
                    {item.medication.dosage || item.medication.purpose}
                  </p>
                </div>
                {item.status === "pending" && (
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      onClick={() => updateDose(item.medication.id, item.time, "taken")}
                      disabled={busy}
                      className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      已吃
                    </button>
                    <button
                      onClick={() => updateDose(item.medication.id, item.time, "skipped")}
                      disabled={busy}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500"
                    >
                      跳过
                    </button>
                  </div>
                )}
                {item.status !== "pending" && (
                  <button
                    onClick={() => updateDose(item.medication.id, item.time)}
                    disabled={busy}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                      item.status === "taken"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {item.status === "taken" ? "✓ 已吃" : "已跳过"}
                  </button>
                )}
                  </>;
                })()}
              </div>
            ))}
          </div>
        </section>
      )}

      {followUps.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2 text-sm font-medium text-purple-700">复查提醒</h2>
          <div className="flex flex-col gap-2">
            {followUps.map(({ visit, days }) => (
              <Link
                key={visit.id}
                href={`/visits/${visit.id}`}
                className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-900">
                    {memberNames.get(visit.memberId) ?? "家庭成员"} · {visit.hospital}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                      days < 0
                        ? "border-red-200 bg-red-100 text-red-700"
                        : "border-purple-200 bg-purple-100 text-purple-700"
                    }`}
                  >
                    {days < 0 ? `已过期 ${Math.abs(days)} 天` : days === 0 ? "今天复查" : `${days} 天后`}
                  </span>
                </div>
                <p className="text-sm text-slate-500">{visit.followUpDate}</p>
                {visit.followUpNotes && (
                  <p className="text-xs text-slate-400">{visit.followUpNotes}</p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {expired.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2 text-sm font-medium text-red-600">已过期 · {expired.length}</h2>
          <div className="flex flex-col gap-2.5">
            {expired.map((m) => (
              <MedicationCard key={m.id} medication={m} memberName={memberNames.get(m.memberId)} />
            ))}
          </div>
        </section>
      )}

      {soon.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2 text-sm font-medium text-amber-600">
            即将过期(30天内) · {soon.length}
          </h2>
          <div className="flex flex-col gap-2.5">
            {soon.map((m) => (
              <MedicationCard key={m.id} medication={m} memberName={memberNames.get(m.memberId)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
