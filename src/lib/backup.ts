import { db } from "@/lib/db";
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  type BackupData,
  type MedicineBoxBackup,
} from "@/lib/backupFormat";

export type RestoreMode = "replace" | "merge";

export async function createBackup(): Promise<MedicineBoxBackup> {
  const [medications, familyMembers, medicalVisits, doseLogs] = await Promise.all([
    db.medications.toArray(),
    db.familyMembers.toArray(),
    db.medicalVisits.toArray(),
    db.doseLogs.toArray(),
  ]);

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: { medications, familyMembers, medicalVisits, doseLogs },
  };
}

export async function restoreBackup(data: BackupData, mode: RestoreMode): Promise<void> {
  await db.transaction(
    "rw",
    db.medications,
    db.familyMembers,
    db.medicalVisits,
    db.doseLogs,
    async () => {
      if (mode === "replace") {
        await db.doseLogs.clear();
        await db.medicalVisits.clear();
        await db.medications.clear();
        await db.familyMembers.clear();
      }

      if (data.familyMembers.length > 0) await db.familyMembers.bulkPut(data.familyMembers);
      if (data.medications.length > 0) await db.medications.bulkPut(data.medications);
      if (data.medicalVisits.length > 0) await db.medicalVisits.bulkPut(data.medicalVisits);
      if (data.doseLogs.length > 0) await db.doseLogs.bulkPut(data.doseLogs);
    },
  );
}
