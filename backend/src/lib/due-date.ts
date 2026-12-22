const DAY = 24 * 60 * 60 * 1000
const ZAMBIA_OFFSET = 2 * 60 * 60 * 1000

export function addMonths(date: Date, month: number) {
  const result = new Date(date)
  result.setUTCDate(1)
  result.setUTCMonth(
    result.getUTCMonth() + month
  )
  const lastDay = new Date(
    result.getUTCFullYear(), result.getUTCMonth() + 1, 0
  ).getUTCDate()
  result.setUTCDate(Math.min(date.getUTCDate(), lastDay))
  return result
}

function dayNumber(date: Date) {
  const local = new Date(date.getTime() + ZAMBIA_OFFSET)
  return Date.UTC(
    local.getUTCFullYear(),
    local.getUTCMonth(),
    local.getUTCDay()
  ) / DAY
}

export function daysRemaining(dueDate: Date) {
  dayNumber(dueDate) - dayNumber(new Date())
}