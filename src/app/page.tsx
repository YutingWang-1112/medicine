"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db, NO_MEMBER } from "@/lib/db";
import { getExpiryStatus } from "@/lib/expiry";
import MedicationCard from "@/components/MedicationCard";
import { seedSampleData } from "@/lib/sampleData";

type StatusFilter = "all" | "expired" | "soon";

export default function HomePage() {
  const allMedications = useLiveQuery(() => db.medications.toArray(), []);
  const members = useLiveQuery(() => db.familyMembers.toArray(), []);
  const medications = useMemo(
    () => (allMedications ?? []).filter((m) => !m.archived),
    [allMedications],
  );
  const memberNames = useMemo(() => {
    const map = new Map<string, string>();
    (members ?? []).forEach((m) => map.set(m.id, m.name));
    return map;
  }, [members]);

  const [query, setQuery] = useState("");
  const [location, setLocation] = useState<string>("全部位置");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const locations = useMemo(() => {
    const set = new Set(medications.map((m) => m.location).filter(Boolean));
    return ["全部位置", ...Array.from(set)];
  }, [medications]);

  const filtered = useMemo(() => {
    return medications
      .filter((m) => {
        if (location !== "全部位置" && m.location !== location) return false;
        if (statusFilter !== "all" && getExpiryStatus(m.expiryDate) !== statusFilter) return false;
        if (query.trim()) {
          const q = query.trim().toLowerCase();
          const memberName = m.memberId === NO_MEMBER ? "" : memberNames.get(m.memberId) ?? "";
          const haystack = `${m.name} ${m.purpose} ${m.category} ${m.location} ${memberName}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  }, [medications, location, statusFilter, query, memberNames]);

  const counts = useMemo(
    () => ({
      total: medications.length,
      expired: medications.filter((m) => getExpiryStatus(m.expiryDate) === "expired").length,
      soon: medications.filter((m) => getExpiryStatus(m.expiryDate) === "soon").length,
    }),
    [medications],
  );

  return (
    <div className="flex flex-col">
      <header className="sticky top-0 z-10 bg-[var(--background)] px-4 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-slate-900">🏠 家庭药箱</h1>
          <span className="text-sm text-slate-400">共 {counts.total} 种</span>
        </div>
        {(counts.expired > 0 || counts.soon > 0) && (
          <Link href="/todo" className="mt-2 flex gap-2 text-xs">
            {counts.expired > 0 && (
              <span className="rounded-full bg-red-100 px-2.5 py-1 font-medium text-red-700">
                {counts.expired} 种已过期
              </span>
            )}
            {counts.soon > 0 && (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 font-medium text-amber-700">
                {counts.soon} 种即将过期
              </span>
            )}
          </Link>
        )}

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索药品名称、用途、位置、成员…"
          className="input mt-3"
        />

        <div className="mt-3 flex gap-2 overflow-x-auto">
          {locations.map((loc) => (
            <button
              key={loc}
              onClick={() => setLocation(loc)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap ${
                location === loc
                  ? "border-teal-600 bg-teal-600 text-white"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              {loc}
            </button>
          ))}
        </div>

        <div className="mt-2 flex gap-2">
          {(
            [
              ["all", "全部状态"],
              ["soon", "即将过期"],
              ["expired", "已过期"],
            ] as [StatusFilter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setStatusFilter(value)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                statusFilter === value
                  ? "border-slate-700 bg-slate-700 text-white"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex flex-col gap-2.5 px-4 pt-2">
        {allMedications === undefined && (
          <p className="mt-10 text-center text-sm text-slate-400">加载中…</p>
        )}

        {allMedications && medications.length === 0 && (
          <div className="mt-10 flex flex-col items-center gap-3 text-center">
            <span className="text-4xl">💊</span>
            <p className="text-slate-500">药箱还是空的,添加第一个药品吧</p>
            <Link
              href="/add/medication"
              className="rounded-xl bg-teal-600 px-5 py-2.5 font-medium text-white"
            >
              手动添加
            </Link>
            <button
              onClick={() => seedSampleData()}
              className="text-sm text-slate-400 underline underline-offset-2"
            >
              加载示例数据体验一下
            </button>
          </div>
        )}

        {allMedications && medications.length > 0 && filtered.length === 0 && (
          <p className="mt-10 text-center text-sm text-slate-400">没有匹配的药品</p>
        )}

        {filtered.map((m) => (
          <MedicationCard
            key={m.id}
            medication={m}
            memberName={m.memberId === NO_MEMBER ? undefined : memberNames.get(m.memberId)}
          />
        ))}
      </main>
    </div>
  );
}
