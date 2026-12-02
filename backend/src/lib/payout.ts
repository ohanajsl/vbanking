const SHARE_PRICE = 50000n // K500 in ngwee 

const toCents = (v: string): bigint => BigInt(Math.round(Number(v) * 100))
const toMoney = (c: bigint): string =>
  `${c / 100n}.${String(c % 100n).padStart(2, "0")}`

type Savings = {
  userId: string
  total: string | null
}

export function calculatePayout(rows: Savings[], repayments = "0") {
  const users = rows.map((r) => {
    const cents = toCents(r.total ?? "0")
    return { userId: r.userId, cents, shares: cents / SHARE_PRICE }
  })

  const total = users.reduce((acc, u) => acc + u.cents, 0n)
  const totalShares = users.reduce((acc, u) => acc + u.shares, 0n)
  if (totalShares === 0n) {
    return []
  }

  const pool = total + toCents(repayments)

  const payouts = users.map((u) => ({
    userId: u.userId,
    cents: (u.shares * pool) / totalShares,
    remainder: (u.shares * pool) % totalShares,
  }))

  let leftover = pool - payouts.reduce((acc, p) => acc + p.cents, 0n)
  const byRemainder = [...payouts].sort((a, b) => Number(b.remainder - a.remainder))
  for (const p of byRemainder) {
    if (leftover === 0n) {
      break
    }
    p.cents += 1n
    leftover -= 1n
  }

  return payouts.map((p) => ({ userId: p.userId, payout: toMoney(p.cents) }))
}