"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { archiveFamilyMember, restoreFamilyMember } from "@/lib/members";
import { parseLocalDate } from "@/lib/date";
import MemberForm, { type MemberFormValues } from "@/components/MemberForm";
import MedicationCard from "@/components/MedicationCard";

function calcAge(birthDate?: string): string | undefined {
  if (!birthDate) return undefined;
  const birth = parseLocalDate(birthDate);
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  const beforeBirthdayThisYear =
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());
  if (beforeBirthdayThisYear) years -= 1;
  if (years < 1) {
    const months =
      (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    return `${Math.max(months, 0)} 个月`;
  }
  return `${years} 岁`;
}

export default function MemberDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const member = useLiveQuery(async () => (await db.familyMembers.get(id)) ?? null, [id]);
  const medications = useLiveQuery(
    () => db.medications.filter((m) => m.memberId === id && !m.archived).toArray(),
    [id],
  );
  const visits = useLiveQuery(
    () => db.medicalVisits.where("memberId").equals(id).toArray(),
    [id],
  );
  const [editing, setEditing] = useState(false);

  const sortedVisits = useMemo(
    () => (visits ?? []).slice().sort((a, b) => b.visitDate.localeCompare(a.visitDate)),
    [visits],
  );

  if (member === undefined) {
    return <p className="px-4 pt-10 text-center text-sm text-slate-400">加载中…</p>;
  }

  if (member === null) {
    return (
      <div className="px-4 pt-10 text-center">
        <p className="text-slate-500">没有找到这位成员,可能已被删除</p>
        <Link href="/members" className="mt-3 inline-block text-teal-600 underline">
          返回成员列表
        </Link>
      </div>
    );
  }

  async function handleUpdate(values: MemberFormValues) {
    await db.familyMembers.update(id, { ...values, updatedAt: Date.now() });
    setEditing(false);
  }

  async function handleDelete() {
    if (!confirm(`确定要移除「${member!.name}」吗?名下的药品会变为“全家共用”,看病记录会保留,之后仍可恢复成员。`)) return;
    await archiveFamilyMember(id);
    router.push("/members");
  }

  async function handleRestore() {
    await restoreFamilyMember(id);
  }

  if (editing) {
    return (
      <div className="px-4 pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-900">编辑成员</h1>
          <button onClick={() => setEditing(false)} className="text-sm text-slate-400">
            取消
          </button>
        </div>
        <MemberForm initial={member} submitLabel="保存修改" onSubmit={handleUpdate} />
      </div>
    );
  }

  const age = calcAge(member.birthDate);

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100">
          {member.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={member.avatar} alt={member.name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-3xl">🧑</span>
          )}
        </div>
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{member.name}</h1>
          <p className="text-sm text-slate-500">
            {member.relation}
            {age ? ` · ${age}` : ""}
          </p>
        </div>
      </div>

      {(member.allergies || member.chronicConditions) && (
        <div className="mt-4 flex flex-col gap-1.5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm">
          {member.allergies && <p className="text-amber-800">⚠️ 过敏史:{member.allergies}</p>}
          {member.chronicConditions && (
            <p className="text-amber-800">🩺 慢性病:{member.chronicConditions}</p>
          )}
        </div>
      )}
      {member.notes && <p className="mt-3 text-sm text-slate-500">{member.notes}</p>}

      {member.archived && (
        <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-500">
          这位成员已从当前家庭成员列表移除,历史看病记录仍保留。
        </p>
      )}

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => setEditing(true)}
          className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600"
        >
          编辑资料
        </button>
        {member.archived ? (
          <button
            onClick={handleRestore}
            className="flex-1 rounded-xl border border-teal-200 py-2.5 text-sm font-medium text-teal-700"
          >
            恢复成员
          </button>
        ) : (
          <button
            onClick={handleDelete}
            className="flex-1 rounded-xl border border-red-200 py-2.5 text-sm font-medium text-red-600"
          >
            移除成员
          </button>
        )}
      </div>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-slate-800">在用药品</h2>
          <Link href={`/add/medication?memberId=${id}`} className="text-sm font-medium text-teal-600">
            + 添加
          </Link>
        </div>
        <div className="mt-2 flex flex-col gap-2.5">
          {medications && medications.length === 0 && (
            <p className="text-sm text-slate-400">暂无专属药品记录</p>
          )}
          {(medications ?? []).map((m) => (
            <MedicationCard key={m.id} medication={m} />
          ))}
        </div>
      </section>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-slate-800">看病记录</h2>
          <Link href={`/add/visit?memberId=${id}`} className="text-sm font-medium text-teal-600">
            + 添加
          </Link>
        </div>
        <div className="mt-2 flex flex-col gap-2.5">
          {sortedVisits.length === 0 && <p className="text-sm text-slate-400">暂无看病记录</p>}
          {sortedVisits.map((v) => (
            <Link
              key={v.id}
              href={`/visits/${v.id}`}
              className="flex flex-col gap-0.5 rounded-2xl border border-slate-200 bg-white p-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-900">{v.hospital}</span>
                <span className="text-xs text-slate-400">{v.visitDate}</span>
              </div>
              <p className="truncate text-sm text-slate-500">{v.diagnosis || v.department}</p>
              {v.followUpDate && (
                <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-xs text-purple-700">
                  复查:{v.followUpDate}
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
