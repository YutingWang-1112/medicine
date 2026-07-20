import assert from "node:assert/strict";
import test from "node:test";
import { daysBetween, localDateString, parseLocalDate } from "../src/lib/date.ts";
import { daysUntilExpiry, formatExpiryDetail, getExpiryStatus } from "../src/lib/expiry.ts";

const reference = new Date(2026, 6, 20, 0, 30);

test("date-only calculations do not shift around UTC or daylight-saving boundaries", () => {
  assert.equal(daysBetween("2026-07-19", reference), -1);
  assert.equal(daysBetween("2026-07-20", reference), 0);
  assert.equal(daysBetween("2026-07-21", reference), 1);
  assert.equal(daysUntilExpiry("2026-07-20", reference), 0);
});

test("expiry status and labels use local calendar days", () => {
  assert.equal(getExpiryStatus("2026-07-19", reference), "expired");
  assert.equal(getExpiryStatus("2026-07-20", reference), "soon");
  assert.equal(getExpiryStatus("2026-08-20", reference), "normal");
  assert.equal(formatExpiryDetail("2026-07-19", reference), "1 天前");
  assert.equal(formatExpiryDetail("2026-07-20", reference), "今天到期");
});

test("local date helpers preserve calendar fields", () => {
  const parsed = parseLocalDate("2026-07-20");
  assert.equal(parsed.getFullYear(), 2026);
  assert.equal(parsed.getMonth(), 6);
  assert.equal(parsed.getDate(), 20);
  assert.equal(localDateString(parsed), "2026-07-20");
});

test("invalid date-only strings are rejected", () => {
  assert.throws(() => daysBetween("20/07/2026", reference), /无效日期/);
});
