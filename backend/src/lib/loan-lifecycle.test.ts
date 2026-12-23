import assert from "node:assert/strict";
import test from "node:test";
import { addMonths } from "./due-date";
import {
  accrueBalance,
  elapsedLoanMonths,
  LOAN_TERM_MONTHS,
  nextRolloverDate,
  rolloverPeriodsDue,
} from "./loan-policy";

test("large loans have one rollover at month four, then monthly", () => {
  const givenAt = new Date("2026-01-15T00:00:00.000Z");
  assert.equal(rolloverPeriodsDue("30000.00", givenAt, new Date("2026-05-14T00:00:00.000Z")), 0);
  assert.equal(rolloverPeriodsDue("30000.00", givenAt, new Date("2026-05-15T00:00:00.000Z")), 1);
  assert.equal(rolloverPeriodsDue("30000.00", givenAt, new Date("2026-07-15T00:00:00.000Z")), 3);
});

test("smaller loans accrue monthly and balances compound to cents", () => {
  const givenAt = new Date("2026-01-15T00:00:00.000Z");
  assert.equal(rolloverPeriodsDue("29999.99", givenAt, new Date("2026-03-15T00:00:00.000Z")), 2);
  assert.equal(accrueBalance("100.00", "0.1500", 2), "132.25");
});

test("loan month boundaries preserve end-of-month dates", () => {
  const givenAt = new Date("2026-01-31T00:00:00.000Z");
  assert.equal(elapsedLoanMonths(givenAt, new Date("2026-02-27T00:00:00.000Z")), 0);
  assert.equal(elapsedLoanMonths(givenAt, new Date("2026-02-28T00:00:00.000Z")), 1);
  assert.equal(
    nextRolloverDate("30000.00", givenAt, 0)?.toISOString(),
    "2026-05-31T00:00:00.000Z",
  );
});

test("loan due dates use the 11-month term", () => {
  const givenAt = new Date("2026-01-15T00:00:00.000Z");
  assert.equal(
    addMonths(givenAt, LOAN_TERM_MONTHS).toISOString(),
    "2026-12-15T00:00:00.000Z",
  );
});
