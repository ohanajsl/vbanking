import { addMonths } from "./due-date";

const HIGH_LOAN_THRESHOLD_CENTS = 3_000_000n;
export const LOAN_TERM_MONTHS = 11;

export function amountToCents(amount: string) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(amount);
  if (!match) {
    throw new Error(`Invalid loan amount: ${amount}`);
  }
  return BigInt(match[1]!) * 100n + BigInt((match[2] ?? "").padEnd(2, "0"));
}

function fromCents(cents: bigint) {
  return `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`;
}

function toRateUnits(rate: string) {
  const match = /^(\d+)(?:\.(\d{1,4}))?$/.exec(rate);
  if (!match) {
    throw new Error(`Invalid loan rollover rate: ${rate}`);
  }
  return BigInt(match[1]!) * 10_000n + BigInt((match[2] ?? "").padEnd(4, "0"));
}

export function elapsedLoanMonths(givenAt: Date, asOf: Date) {
  if (asOf < givenAt) {
    return 0;
  }
  const calendarMonths =
    (asOf.getUTCFullYear() - givenAt.getUTCFullYear()) * 12 +
    asOf.getUTCMonth() -
    givenAt.getUTCMonth();
  return addMonths(givenAt, calendarMonths) > asOf
    ? calendarMonths - 1
    : calendarMonths;
}

export function rolloverPeriodsDue(
  principal: string,
  givenAt: Date,
  asOf: Date,
) {
  const firstRolloverMonth =
    amountToCents(principal) >= HIGH_LOAN_THRESHOLD_CENTS ? 4 : 1;
  return Math.max(
    0,
    elapsedLoanMonths(givenAt, asOf) - firstRolloverMonth + 1,
  );
}

export function accrueBalance(balance: string, rate: string, periods: number) {
  let cents = amountToCents(balance);
  const rateUnits = toRateUnits(rate);
  for (let period = 0; period < periods; period += 1) {
    cents += (cents * rateUnits + 5_000n) / 10_000n;
  }
  return fromCents(cents);
}

export function nextRolloverDate(
  principal: string,
  givenAt: Date | null,
  periodsApplied: number,
) {
  if (!givenAt) {
    return null;
  }
  const firstRolloverMonth =
    amountToCents(principal) >= HIGH_LOAN_THRESHOLD_CENTS ? 4 : 1;
  return addMonths(givenAt, firstRolloverMonth + periodsApplied);
}
