import type { Trip } from '../types'

type Props = { history: Trip[]; onClose: () => void }

export function TripHistory({ history, onClose }: Props) {
  if (history.length === 0) {
    return (
      <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <h3>Trip history</h3>
          <p className="empty-hint">No past trips yet.</p>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <h3>Trip history</h3>
        <ul className="history-list">
          {history.map((t) => (
            <li key={t.id} className="history-item">
              <span className="history-name">{t.name || 'Unnamed trip'}</span>
              <span className="history-meta">
                {t.people.length} people · {t.bills.length} bills
                {t.endedAt && (
                  <> · {new Date(t.endedAt).toLocaleDateString()}</>
                )}
              </span>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}
