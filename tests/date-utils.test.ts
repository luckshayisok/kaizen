import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, daysBetween, isDay, todayISO, weekday } from "../lib/date-utils";

test("the day changes at midnight in India, not at 5:30 AM", () => {
  assert.equal(todayISO(new Date("2026-12-31T18:29:59Z")), "2026-12-31"); // 11:59 PM IST
  assert.equal(todayISO(new Date("2026-12-31T18:30:00Z")), "2027-01-01"); // 12:00 AM IST
  assert.equal(todayISO(new Date("2026-12-31T23:59:00Z")), "2027-01-01"); // 5:29 AM IST
});

test("addDays crosses months, years and leap days", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2027-01-01", -1), "2026-12-31");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
});

test("daysBetween includes both ends", () => {
  assert.deepEqual(daysBetween("2026-12-30", "2027-01-01"), ["2026-12-30", "2026-12-31", "2027-01-01"]);
});

test("weekday does not depend on the machine's time zone", () => {
  assert.equal(weekday("2027-01-01"), 5); // Friday
  assert.equal(weekday("2027-01-03"), 0); // Sunday
});

test("isDay rejects anything that is not a real date", () => {
  assert.ok(isDay("2027-01-08"));
  for (const bad of ["2027-02-30", "08-01-2027", "", null, undefined, "2027-01-08T00:00"]) {
    assert.equal(isDay(bad), false);
  }
});
