import assert from "node:assert/strict";
import test from "node:test";
import type { DoseLog, Medication } from "../src/lib/db.ts";
import { buildTodayDoseItems, getDoseProgress } from "../src/lib/reminders.ts";

const medication: Medication = {
  id: "med-1",
  name: "测试药品",
  category: "其他",
  location: "客厅药箱",
  purpose: "测试",
  expiryDate: "2027-01-01",
  archived: false,
  memberId: "shared",
  reminderEnabled: true,
  reminderTimes: ["08:00", "20:00"],
  createdAt: 1,
  updatedAt: 1,
};

test("uses the newest record when a dose slot contains legacy duplicates", () => {
  const logs: DoseLog[] = [
    { id: "old", medicationId: "med-1", date: "2026-07-20", time: "08:00", status: "skipped", loggedAt: 1 },
    { id: "new", medicationId: "med-1", date: "2026-07-20", time: "08:00", status: "taken", loggedAt: 2 },
  ];
  const items = buildTodayDoseItems([medication], logs);
  assert.equal(items[0].status, "taken");
  assert.equal(items[0].logId, "new");
});

test("summarizes pending, taken and skipped doses", () => {
  const items = buildTodayDoseItems([medication], [
    { id: "done", medicationId: "med-1", date: "2026-07-20", time: "08:00", status: "taken", loggedAt: 1 },
  ]);
  assert.deepEqual(getDoseProgress(items), { total: 2, taken: 1, skipped: 0, pending: 1 });
});

test("does not schedule archived medication", () => {
  assert.deepEqual(buildTodayDoseItems([{ ...medication, archived: true }], []), []);
});
