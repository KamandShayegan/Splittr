import { computeBalances, computeSettlements } from '../utils/settle'
import type { Trip } from '../types'

type Props = { trip: Trip }

export function SettleView({ trip }: Props) {
  const balances = computeBalances(trip.people, trip.bills)
  const settlements = computeSettlements(balances)

  return (
    <div className="settle-view">
      <h3>Balances</h3>
      <div className="balance-list">
        {balances.map(({ person, balance }) => (
          <div
            key={person}
            className={`balance-item balance-${balance > 0.001 ? 'positive' : balance < -0.001 ? 'negative' : 'zero'}`}
          >
            <span className="balance-name">{person}</span>
            <span className="balance-value">
              {balance > 0.001 ? '+' : ''}€{balance.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      {settlements.length > 0 && (
        <>
          <h3>Who pays whom</h3>
          <ul className="settlements-list">
            {settlements.map((s, i) => (
              <li key={i}>
                <strong>{s.from}</strong> → <strong>{s.to}</strong>: €{s.amount.toFixed(2)}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
