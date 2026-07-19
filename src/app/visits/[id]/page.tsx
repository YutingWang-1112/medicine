"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import VisitForm, { type VisitFormValues } from "@/components/VisitForm";

export default function VisitDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const visit = useLiveQuery(async () => (await db.medicalVisits.get(id)) ?? null, [id]);
  const member = useLiveQuery(async () => {
    if (!visit) return null;
    return (await db.familyMembers.get(visit.memberId)) ?? null;
  }, [visit?.memberId]);
  const [editing, setEditing] = useState(false);

  if (visit === undefined) {
    return <p className="px-4 pt-10 text-center text-sm text-slate-400">加载中…</p>;
  }

  if (visit === null) {
    return (
      <div className="px-4 pt-10 text-center">
        <p className="text-slate-500">没有找到这条记录,可能已被删除</p>
        <Link href="/members" className="mt-3 inline-block text-teal-600 underline">
          返回成员列表
        </Link>
      </div>
    );
  }

  async function handleUpdate(values: VisitFormValues) {
    await db.medicalVisits.update(id, { ...values, updatedAt: Date.now() });
    setEditing(false);
  }

  async function handleDelete() {
    if (!confirm(`确定要删除这条「${visit!.hospital}」的看病记录吗?`)) return;
    await db.medicalVisits.delete(id);
    router.push(`/members/${visit!.memberId}`);
  }

  if (editing) {
    return (
      <div className="px-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-900">编辑看病记录</h1>
          <button onClick={() => setEditing(false)} className="text-sm text-slate-400">
            取消
          </button>
        </div>
        <VisitForm initial={visit} submitLabel="保存修改" onSubmit={handleUpdate} />
      </div>
    );
  }

  return (
    <div className="px-4 pt-6 pb-4">
      <h1 className="text-xl font-semibold text-slate-900">{visit.hospital}</h1>
      <p className="text-sm text-slate-400">
        {member?.name ?? "家庭成员"} · {visit.visitDate}
        {visit.department ? ` · ${visit.department}` : ""}
      </p>

      <dl className="mt-4 flex flex-col divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
        <Row label="医生" value={visit.doctorName} />
        <Row label="诊断 / 病情" value={visit.diagnosis} />
        <Row label="处理 / 用药情况" value={visit.treatment} />
        <Row label="花费" value={visit.cost ? `¥${visit.cost}` : undefined} />
        <Row label="复查日期" value={visit.followUpDate} />
        <Row label="复查注意事项" value={visit.followUpNotes} />
        <Row label="备注" value={visit.notes} />
      </dl>

      {visit.photos.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {visit.photos.map((p, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={p} alt={`照片 ${i + 1}`} className="h-24 w-24 rounded-xl object-cover" />
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-2">
        <button
          onClick={() => setEditing(true)}
          className="rounded-xl bg-teal-600 py-3 font-medium text-white"
        >
          编辑
        </button>
        <button
          onClick={handleDelete}
          className="rounded-xl border border-red-200 py-3 font-medium text-red-600"
        >
          删除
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
