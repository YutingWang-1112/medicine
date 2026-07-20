"use client";

import { useRouter } from "next/navigation";
import { db, newId } from "@/lib/db";
import MemberForm, { type MemberFormValues } from "@/components/MemberForm";

export default function AddMemberPage() {
  const router = useRouter();

  async function handleSubmit(values: MemberFormValues) {
    const now = Date.now();
    const id = newId();
    await db.familyMembers.add({ id, ...values, archived: false, createdAt: now, updatedAt: now });
    router.push(`/members/${id}`);
  }

  return (
    <div className="px-4 pt-6">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">添加家庭成员</h1>
      <MemberForm submitLabel="保存" onSubmit={handleSubmit} />
    </div>
  );
}
