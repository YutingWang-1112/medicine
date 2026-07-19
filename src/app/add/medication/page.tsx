"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { db, newId } from "@/lib/db";
import MedicationForm, { type MedicationFormValues } from "@/components/MedicationForm";

function AddMedicationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const memberId = searchParams.get("memberId") ?? undefined;

  async function handleSubmit(values: MedicationFormValues) {
    const now = Date.now();
    await db.medications.add({
      id: newId(),
      ...values,
      archived: false,
      createdAt: now,
      updatedAt: now,
    });
    router.push(memberId ? `/members/${memberId}` : "/");
  }

  return (
    <MedicationForm submitLabel="保存药品" defaultMemberId={memberId} onSubmit={handleSubmit} />
  );
}

export default function AddMedicationPage() {
  return (
    <div className="px-4 pt-6">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">添加药品</h1>
      <Suspense fallback={null}>
        <AddMedicationForm />
      </Suspense>
    </div>
  );
}
