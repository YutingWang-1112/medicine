import assert from "node:assert/strict";
import test from "node:test";
import { BACKUP_FORMAT, BACKUP_VERSION, parseBackupText, parseBackupValue } from "../src/lib/backupFormat.ts";

const medication = {
  id: "med-1",
  name: "测试药品",
  category: "其他",
  location: "客厅药箱",
  purpose: "测试",
  expiryDate: "2027-01-01",
  archived: false,
  memberId: "shared",
  reminderEnabled: false,
  reminderTimes: [],
  createdAt: 1,
  updatedAt: 1,
};

test("parses a complete versioned backup", () => {
  const parsed = parseBackupValue({
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: "2026-07-20T00:00:00.000Z",
    data: {
      medications: [medication],
      familyMembers: [],
      medicalVisits: [],
      doseLogs: [],
    },
  });

  assert.equal(parsed.kind, "full");
  assert.equal(parsed.data.medications[0].name, "测试药品");
});

test("keeps compatibility with legacy medication-only backups", () => {
  const parsed = parseBackupText(JSON.stringify([medication]));
  assert.equal(parsed.kind, "legacy-medications");
  assert.equal(parsed.data.medications.length, 1);
  assert.deepEqual(parsed.data.familyMembers, []);
});

test("rejects unsupported versions and malformed records", () => {
  assert.throws(
    () =>
      parseBackupValue({
        format: BACKUP_FORMAT,
        version: 99,
        exportedAt: "2026-07-20T00:00:00.000Z",
        data: {},
      }),
    /不支持的备份版本/,
  );
  assert.throws(() => parseBackupText("not-json"), /有效的 JSON/);
  assert.throws(() => parseBackupValue([{}]), /药品数据格式不正确/);
});
