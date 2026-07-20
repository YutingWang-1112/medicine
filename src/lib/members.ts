import { db, NO_MEMBER } from "@/lib/db";

export async function archiveFamilyMember(memberId: string): Promise<void> {
  const updatedAt = Date.now();
  await db.transaction("rw", db.familyMembers, db.medications, async () => {
    await db.medications
      .filter((medication) => medication.memberId === memberId)
      .modify({ memberId: NO_MEMBER, updatedAt });
    await db.familyMembers.update(memberId, { archived: true, updatedAt });
  });
}

export async function restoreFamilyMember(memberId: string): Promise<void> {
  await db.familyMembers.update(memberId, { archived: false, updatedAt: Date.now() });
}
