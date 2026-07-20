"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";

export default function MembersPage() {
  const members = useLiveQuery(() => db.familyMembers.toArray(), []);
  const activeMembers = (members ?? []).filter((member) => !member.archived);
  const archivedMembers = (members ?? []).filter((member) => member.archived);

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">家庭成员</h1>
        <Link href="/add/member" className="text-sm font-medium text-teal-600">
          + 添加成员
        </Link>
      </div>

      {members && activeMembers.length === 0 && (
        <div className="mt-10 flex flex-col items-center gap-3 text-center">
          <span className="text-4xl">👨‍👩‍👧</span>
          <p className="text-slate-500">还没有添加家庭成员</p>
          <Link href="/add/member" className="rounded-xl bg-teal-600 px-5 py-2.5 font-medium text-white">
            添加第一位成员
          </Link>
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2.5">
        {activeMembers.map((m) => (
          <Link
            key={m.id}
            href={`/members/${m.id}`}
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100">
              {m.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.avatar} alt={m.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-2xl">🧑</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-slate-900">{m.name}</h3>
              <p className="text-sm text-slate-400">{m.relation}</p>
              {m.allergies && <p className="mt-0.5 truncate text-xs text-red-500">过敏:{m.allergies}</p>}
            </div>
          </Link>
        ))}
      </div>

      {archivedMembers.length > 0 && (
        <details className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer text-sm font-medium text-slate-500">
            已移除成员 · {archivedMembers.length}
          </summary>
          <div className="mt-3 flex flex-col gap-2">
            {archivedMembers.map((member) => (
              <Link
                key={member.id}
                href={`/members/${member.id}`}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm"
              >
                <span className="text-slate-700">{member.name}</span>
                <span className="text-teal-600">查看 / 恢复</span>
              </Link>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
