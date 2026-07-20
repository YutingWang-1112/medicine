import { db, newId, type DoseLog, type DoseStatus, type Medication } from "./db.ts";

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
      const log = todayLogs
        .filter((l) => l.medicationId === med.id && l.time === time)
        .sort((a, b) => b.loggedAt - a.loggedAt)[0];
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
): Promise<void> {
  const loggedAt = Date.now();
  await db.transaction("rw", db.doseLogs, async () => {
    const matches = await db.doseLogs
      .where("medicationId")
      .equals(medicationId)
      .filter((log) => log.date === date && log.time === time)
      .toArray();
    const [existing, ...duplicates] = matches.sort((a, b) => b.loggedAt - a.loggedAt);

    if (existing) {
      await db.doseLogs.update(existing.id, { status, loggedAt });
    } else {
      await db.doseLogs.add({ id: newId(), medicationId, date, time, status, loggedAt });
    }
    if (duplicates.length > 0) {
      await db.doseLogs.bulkDelete(duplicates.map((log) => log.id));
    }
  });
}

export async function clearDoseStatus(
  medicationId: string,
  date: string,
  time: string,
): Promise<void> {
  await db.doseLogs
    .where("medicationId")
    .equals(medicationId)
    .filter((log) => log.date === date && log.time === time)
    .delete();
}

export function getDoseProgress(items: DoseItem[]) {
  const taken = items.filter((item) => item.status === "taken").length;
  const skipped = items.filter((item) => item.status === "skipped").length;
  return { total: items.length, taken, skipped, pending: items.length - taken - skipped };
}
