import { db, newId, type DoseLog, type DoseStatus, type Medication } from "@/lib/db";

export interface DoseItem {
  medication: Medication;
  time: string;
  status: "pending" | "taken" | "skipped";
  logId?: string;
}

export function buildTodayDoseItems(
  medications: Medication[],
  todayLogs: DoseLog[],
): DoseItem[] {
  const items: DoseItem[] = [];
  for (const med of medications) {
    if (med.archived || !med.reminderEnabled) continue;
    for (const time of med.reminderTimes) {
      const log = todayLogs.find((l) => l.medicationId === med.id && l.time === time);
      items.push({
        medication: med,
        time,
        status: log?.status ?? "pending",
        logId: log?.id,
      });
    }
  }
  return items.sort((a, b) => a.time.localeCompare(b.time));
}

export async function setDoseStatus(
  medicationId: string,
  date: string,
  time: string,
  status: DoseStatus,
  logId?: string,
): Promise<void> {
  const loggedAt = Date.now();
  if (logId) {
    await db.doseLogs.update(logId, { status, loggedAt });
  } else {
    await db.doseLogs.add({ id: newId(), medicationId, date, time, status, loggedAt });
  }
}

export async function clearDoseStatus(logId: string): Promise<void> {
  await db.doseLogs.delete(logId);
}
