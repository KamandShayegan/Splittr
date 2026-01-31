import type { Bill, Balance, Settlement } from '../types'

/**
 * Compute each person's net balance (positive = owed money, negative = owes money).
 * Then reduce to minimal list of who pays whom.
 */
export function computeBalances(people: string[], bills: Bill[]): Balance[] {
  const map = new Map<string, number>()
  for (const p of people) map.set(p, 0)

  for (const b of bills) {
    const share = b.amountEur / b.sharedBy.length
    map.set(b.paidBy, (map.get(b.paidBy) ?? 0) + b.amountEur)
    for (const p of b.sharedBy) {
      map.set(p, (map.get(p) ?? 0) - share)
    }
  }

  return people.map((person) => ({ person, balance: map.get(person) ?? 0 }))
}

/**
 * Minimal settlements: who pays whom how much (greedy reduction).
 */
export function computeSettlements(balances: Balance[]): Settlement[] {
  const debtors = balances
    .filter((b) => b.balance < -0.001)
    .map((b) => ({ person: b.person, balance: -b.balance }))
    .sort((a, b) => b.balance - a.balance)
  const creditors = balances
    .filter((b) => b.balance > 0.001)
    .map((b) => ({ person: b.person, balance: b.balance }))
    .sort((a, b) => b.balance - a.balance)

  const out: Settlement[] = []
  let i = 0
  let j = 0
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i]
    const c = creditors[j]
    const amount = Math.min(d.balance, c.balance)
    if (amount > 0.001) {
      out.push({ from: d.person, to: c.person, amount: Math.round(amount * 100) / 100 })
    }
    d.balance -= amount
    c.balance -= amount
    if (d.balance < 0.001) i++
    if (c.balance < 0.001) j++
  }
  return out
}
