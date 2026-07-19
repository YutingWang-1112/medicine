"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { db, newId } from "@/lib/db";
import VisitForm, { type VisitFormValues } from "@/components/VisitForm";

function AddVisitForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const memberId = searchParams.get("memberId") ?? undefined;

  async function handleSubmit(values: VisitFormValues) {
    const now = Date.now();
    const id = newId();
    await db.medicalVisits.add({ id, ...values, createdAt: now, updatedAt: now });
    router.push(`/members/${values.memberId}`);
  }

  return <VisitForm submitLabel="保存看病记录" defaultMemberId={memberId} onSubmit={handleSubmit} />;
}

export default function AddVisitPage() {
  return (
    <div className="px-4 pt-6">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">添加看病记录</h1>
      <Suspense fallback={null}>
        <AddVisitForm />
      </Suspense>
    </div>
  );
}
