"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { db, NO_MEMBER } from "@/lib/db";
import ExpiryBadge from "@/components/ExpiryBadge";
import MedicationForm, { type MedicationFormValues } from "@/components/MedicationForm";

export default function MedicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const medication = useLiveQuery(
    async () => (await db.medications.get(id)) ?? null,
    [id],
  );
  const [editing, setEditing] = useState(false);
  const memberName = useLiveQuery(async () => {
    if (!medication || medication.memberId === NO_MEMBER) return null;
    const member = await db.familyMembers.get(medication.memberId);
    return member?.name ?? null;
  }, [medication?.memberId]);

  if (medication === undefined) {
    return <p className="px-4 pt-10 text-center text-sm text-slate-400">加载中…</p>;
  }

  if (medication === null) {
    return (
      <div className="px-4 pt-10 text-center">
        <p className="text-slate-500">没有找到这个药品,可能已被删除</p>
        <Link href="/" className="mt-3 inline-block text-teal-600 underline">
          返回药箱
        </Link>
      </div>
    );
  }

  async function handleUpdate(values: MedicationFormValues) {
    await db.medications.update(id, { ...values, updatedAt: Date.now() });
    setEditing(false);
  }

  async function handleDelete() {
    if (!confirm(`确定要删除「${medication!.name}」吗?`)) return;
    await db.medications.delete(id);
    router.push("/");
  }

  async function handleArchive() {
    const archived = !medication!.archived;
    if (archived && !confirm(`确定将「${medication!.name}」标记为已用完 / 丢弃吗?归档后将停止服药提醒。`)) return;
    await db.medications.update(id, { archived, updatedAt: Date.now() });
    if (!archived) router.push("/");
  }

  if (editing) {
    return (
      <div className="px-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-900">编辑药品</h1>
          <button onClick={() => setEditing(false)} className="text-sm text-slate-400">
            取消
          </button>
        </div>
        <MedicationForm initial={medication} submitLabel="保存修改" onSubmit={handleUpdate} />
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-start gap-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100 flex items-center justify-center">
          {medication.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={medication.photo} alt={medication.name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-3xl">💊</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-semibold text-slate-900">{medication.name}</h1>
          <p className="text-sm text-slate-500">{medication.category}</p>
          <div className="mt-2">
            <ExpiryBadge expiryDate={medication.expiryDate} />
          </div>
        </div>
      </div>

      {medication.archived && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          这个药品已归档，不会出现在药箱和服药提醒中。需要时可以恢复。
        </div>
      )}

      <dl className="mt-6 flex flex-col divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
        <Row label="谁在用" value={memberName ?? "全家共用"} />
        <Row label="存放位置" value={medication.location} />
        <Row label="用途 / 适应症" value={medication.purpose} />
        <Row label="有效期至" value={medication.expiryDate} />
        <Row label="生产日期" value={medication.manufactureDate} />
        <Row label="规格 / 数量" value={medication.quantity} />
        <Row label="用法用量" value={medication.dosage} />
        <Row
          label="服药提醒"
          value={
            medication.reminderEnabled && medication.reminderTimes.length > 0
              ? medication.reminderTimes.join(" / ")
              : undefined
          }
        />
        <Row label="备注" value={medication.notes} />
      </dl>

      <div className="mt-6 flex flex-col gap-2">
        <button
          onClick={() => setEditing(true)}
          className="rounded-xl bg-teal-600 py-3 font-medium text-white"
        >
          编辑
        </button>
        <button
          onClick={handleArchive}
          className="rounded-xl border border-slate-200 py-3 font-medium text-slate-600"
        >
          {medication.archived ? "恢复到药箱" : "标记为已用完 / 丢弃"}
        </button>
        <button
          onClick={handleDelete}
          className="rounded-xl border border-red-200 py-3 font-medium text-red-600"
        >
          彻底删除
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <dt className="shrink-0 text-sm text-slate-400">{label}</dt>
      <dd className="text-right text-sm text-slate-800">{value}</dd>
    </div>
  );
}
