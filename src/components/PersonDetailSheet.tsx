import { useState, useMemo, useEffect } from 'react'
import { computeBalances, computeSettlements } from '../utils/settle'
import type { Trip } from '../types'

type Props = {
  person: string
  trip: Trip
  onClose: () => void
  onRenameSubmit: (newName: string) => void
  onRemove: () => void
}

function balanceVariant(balance: number): 'positive' | 'negative' | 'zero' {
  if (balance > 0.001) return 'positive'
  if (balance < -0.001) return 'negative'
  return 'zero'
}

function PencilIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  )
}

function XIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

export function PersonDetailSheet({ person, trip, onClose, onRenameSubmit, onRemove }: Props) {
  const [isEditingName, setIsEditingName] = useState(false)
  const [renameValue, setRenameValue] = useState(person)

  useEffect(() => {
    setRenameValue(person)
  }, [person])

  const { balance, pays, receives } = useMemo(() => {
    const balances = computeBalances(trip.people, trip.bills)
    const settlements = computeSettlements(balances)
    const balanceEntry = balances.find((b) => b.person === person)
    const balanceVal = balanceEntry?.balance ?? 0
    const pays = settlements.filter((s) => s.from === person)
    const receives = settlements.filter((s) => s.to === person)
    return { balance: balanceVal, pays, receives }
  }, [person, trip.people, trip.bills])

  const variant = balanceVariant(balance)
  const initial = person.charAt(0).toUpperCase()

  const startEditing = () => {
    setRenameValue(person)
    setIsEditingName(true)
  }

  const saveRename = () => {
    const trimmed = renameValue.trim()
    if (trimmed && trimmed !== person && !trip.people.includes(trimmed)) {
      onRenameSubmit(trimmed)
    }
    setIsEditingName(false)
  }

  const cancelRename = () => {
    setRenameValue(person)
    setIsEditingName(false)
  }

  const trimmedRename = renameValue.trim()
  const canSaveRename =
    trimmedRename.length > 0 && trimmedRename !== person && !trip.people.includes(trimmedRename)

  return (
    <div className="person-detail-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${person} – who pays whom`}>
      <div className="person-detail-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="person-detail-header">
          <div className="person-detail-actions">
            <button
              type="button"
              className="person-detail-action person-detail-action-edit"
              onClick={isEditingName ? undefined : startEditing}
              title="Rename"
              disabled={isEditingName}
              aria-hidden={isEditingName}
            >
              <PencilIcon />
            </button>
            <button type="button" className="person-detail-action person-detail-action-delete" onClick={onRemove} title="Remove from trip">
              <XIcon />
            </button>
          </div>
          <button type="button" className="person-detail-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className={`person-detail-avatar person-detail-avatar--${variant}`}>
          <span>{initial}</span>
        </div>
        {isEditingName ? (
          <div className="person-detail-rename">
            <input
              type="text"
              className="input person-detail-rename-input"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveRename()}
              placeholder="Name"
              autoFocus
            />
            <div className="person-detail-rename-actions">
              <button type="button" className="btn btn-secondary btn-small" onClick={cancelRename}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary btn-small" onClick={saveRename} disabled={!canSaveRename}>
                Save
              </button>
            </div>
          </div>
        ) : (
          <h2 className="person-detail-name">{person}</h2>
        )}
        <div className={`person-detail-balance person-detail-balance--${variant}`}>
          {balance > 0.001 ? '+' : ''}€{balance.toFixed(2)}
        </div>
        <div className="person-detail-settlements">
          {pays.length > 0 && (
            <div className="person-detail-block">
              <h4>Pays</h4>
              <ul>
                {pays.map((s, i) => (
                  <li key={i}>
                    <span className="person-detail-flow">{person} → {s.to}</span>
                    <span className="person-detail-amount">€{s.amount.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {receives.length > 0 && (
            <div className="person-detail-block">
              <h4>Receives</h4>
              <ul>
                {receives.map((s, i) => (
                  <li key={i}>
                    <span className="person-detail-flow">{s.from} → {person}</span>
                    <span className="person-detail-amount">€{s.amount.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {pays.length === 0 && receives.length === 0 && (
            <p className="person-detail-even">All settled</p>
          )}
        </div>
      </div>
    </div>
  )
}
