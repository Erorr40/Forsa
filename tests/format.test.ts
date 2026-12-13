import test from "node:test";
import assert from "node:assert/strict";
import { daysUntil, deadlineLabel, formatDate } from "../src/lib/format.ts";

test("daysUntil and deadlineLabel treat YYYY-MM-DD as local calendar dates without off-by-one shift", () => {
  // Simulate late night local time (23:30) on 2026-12-05
  const lateNightSameDay = new Date(2026, 11, 5, 23, 30, 0);
  assert.equal(daysUntil("2026-12-05", lateNightSameDay), 0);
  assert.deepEqual(deadlineLabel("2026-12-05", lateNightSameDay), {
    text: "Today",
    urgent: true,
    closed: false,
  });

  assert.equal(daysUntil("2026-12-06", lateNightSameDay), 1);
  assert.deepEqual(deadlineLabel("2026-12-06", lateNightSameDay), {
    text: "Tomorrow",
    urgent: true,
    closed: false,
  });

  assert.equal(daysUntil("2026-12-04", lateNightSameDay), -1);
  assert.deepEqual(deadlineLabel("2026-12-04", lateNightSameDay), {
    text: "Closed",
    urgent: false,
    closed: true,
  });

  assert.deepEqual(deadlineLabel("2026-12-12", lateNightSameDay), {
    text: "7 days left",
    urgent: true,
    closed: false,
  });
});

test("formatDate formats ISO calendar dates consistently", () => {
  assert.equal(formatDate("2026-12-18"), "Dec 18, 2026");
  assert.equal(formatDate("not-a-date"), "not-a-date");
});
