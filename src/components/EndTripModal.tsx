import { computeBalances, computeSettlements } from '../utils/settle'
import type { Trip } from '../types'

type Props = { trip: Trip; onConfirm: () => void; onClose: () => void }

export function EndTripModal({ trip, onConfirm, onClose }: Props) {
  const balances = computeBalances(trip.people, trip.bills)
  const settlements = computeSettlements(balances)

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="End trip">
      <div className="modal modal-wide end-trip-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="end-trip-title">End trip</h3>
        <p className="end-trip-hint">Final overview. Confirm when all expenses are settled.</p>
        <div className="end-trip-content">
          <div className="end-trip-balances">
            <p className="end-trip-label">Balances</p>
            <ul className="balance-list" aria-label="Balances">
              {balances.map(({ person, balance }) => (
                <li
                  key={person}
                  className={`balance-item balance-${balance > 0.001 ? 'positive' : balance < -0.001 ? 'negative' : 'zero'}`}
                >
                  <span className="balance-name">{person}</span>
                  <span className="balance-value">
                    {balance > 0.001 ? '+' : ''}€{balance.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {settlements.length > 0 && (
            <div className="end-trip-payments">
              <p className="end-trip-label">Payments</p>
              <ul className="settlements-list" aria-label="Payments to settle">
                {settlements.map((s, i) => (
                  <li key={i}>
                    <span className="settlement-from">{s.from}</span>
                    <span className="settlement-arrow">→</span>
                    <span className="settlement-to">{s.to}</span>
                    <span className="settlement-amount">€{s.amount.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="modal-actions end-trip-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Back
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            All settled — end trip
          </button>
        </div>
      </div>
    </div>
  )
}
