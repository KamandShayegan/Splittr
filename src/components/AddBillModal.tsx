import { useState, useEffect, useRef } from 'react'
import type { Bill } from '../types'

type SplitMode = 'all' | 'onlyMe' | 'some'

type Props = {
  people: string[]
  billsCount: number
  editBillIndex?: number
  me: string | null
  onConfirm: (bill: Omit<Bill, 'id' | 'createdAt'>) => void
  onClose: () => void
  edit?: Bill | null
}

function inferMode(people: string[], paidBy: string, sharedBy: string[]): SplitMode {
  if (sharedBy.length === people.length) return 'all'
  if (sharedBy.length === 1 && sharedBy[0] === paidBy) return 'onlyMe'
  return 'some'
}

function defaultPaidBy(people: string[], me: string | null): string {
  if (me && people.includes(me)) return me
  return people[0] ?? ''
}

export function AddBillModal({ people, billsCount, editBillIndex = 1, me, onConfirm, onClose, edit }: Props) {
  const [title, setTitle] = useState(edit ? (edit.title ?? '') : '')
  const [amount, setAmount] = useState(edit ? String(edit.amountEur) : '')
  const [paidBy, setPaidBy] = useState(edit?.paidBy ?? defaultPaidBy(people, me))
  const [paidByOpen, setPaidByOpen] = useState(false)
  const paidByPickerRef = useRef<HTMLDivElement>(null)
  const [splitMode, setSplitMode] = useState<SplitMode>(() =>
    edit ? inferMode(people, edit.paidBy, edit.sharedBy) : 'all'
  )
  const [sharedBy, setSharedBy] = useState<string[]>(edit?.sharedBy ?? people.slice())

  useEffect(() => {
    if (edit) {
      setTitle(edit.title ?? '')
      setAmount(edit.amountEur.toString())
      setPaidBy(edit.paidBy)
      setSplitMode(inferMode(people, edit.paidBy, edit.sharedBy))
      setSharedBy([...edit.sharedBy])
    } else {
      setTitle('')
      setAmount('')
      setPaidBy(defaultPaidBy(people, me))
      setSplitMode('all')
      setSharedBy(people.slice())
    }
  }, [edit, people, me, billsCount, editBillIndex])

  const toggleShared = (name: string) => {
    setSharedBy((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    )
  }

  const handleSetMode = (mode: SplitMode) => {
    setSplitMode(mode)
    if (mode === 'all') setSharedBy(people.slice())
    if (mode === 'onlyMe') setSharedBy([paidBy])
  }

  useEffect(() => {
    if (splitMode === 'onlyMe') setSharedBy([paidBy])
  }, [splitMode, paidBy])

  useEffect(() => {
    if (!paidByOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (paidByPickerRef.current && !paidByPickerRef.current.contains(e.target as Node)) {
        setPaidByOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [paidByOpen])

  const effectiveSharedBy =
    splitMode === 'all' ? people : splitMode === 'onlyMe' ? [paidBy] : sharedBy

  const submit = () => {
    const titleTrimmed = title.trim()
    const num = parseFloat(amount.replace(',', '.'))
    if (
      !titleTrimmed ||
      !Number.isFinite(num) ||
      num <= 0 ||
      effectiveSharedBy.length === 0
    )
      return
    onConfirm({
      title: titleTrimmed,
      amountEur: num,
      paidBy,
      sharedBy: effectiveSharedBy,
    })
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{edit ? 'Edit bill' : 'Add bill'}</h3>
        <div className="field">
          <label>
            Title <span className="field-required" aria-hidden="true">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Dinner"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input"
            required
          />
        </div>
        <div className="field">
          <label>
            Amount (€) <span className="field-required" aria-hidden="true">*</span>
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="input"
          />
        </div>
        <div className="field">
          <label>Paid by</label>
          <div className="paid-by-picker" ref={paidByPickerRef}>
            <button
              type="button"
              className="input paid-by-trigger"
              onClick={() => setPaidByOpen((open) => !open)}
              aria-expanded={paidByOpen}
              aria-haspopup="listbox"
              aria-label="Paid by"
            >
              {paidBy || 'Choose…'}
            </button>
            {paidByOpen && (
              <ul
                className="paid-by-options"
                role="listbox"
                aria-label="Paid by"
              >
                {people.map((p) => (
                  <li key={p}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={paidBy === p}
                      className={`paid-by-option ${paidBy === p ? 'paid-by-option--selected' : ''}`}
                      onClick={() => {
                        setPaidBy(p)
                        setPaidByOpen(false)
                      }}
                    >
                      {p}
                      {paidBy === p && <span className="paid-by-check" aria-hidden>✓</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="field">
          <label>Split between</label>
          <div className="split-between-options">
            <button
              type="button"
              className={`split-opt ${splitMode === 'all' ? 'split-opt-active' : ''}`}
              onClick={() => handleSetMode('all')}
            >
              All
            </button>
            <button
              type="button"
              className={`split-opt ${splitMode === 'onlyMe' ? 'split-opt-active' : ''}`}
              onClick={() => handleSetMode('onlyMe')}
            >
              Only me
            </button>
            <button
              type="button"
              className={`split-opt ${splitMode === 'some' ? 'split-opt-active' : ''}`}
              onClick={() => handleSetMode('some')}
            >
              {splitMode === 'some' && sharedBy.length > 0 ? sharedBy.length : 'Some'}
            </button>
          </div>
          {splitMode === 'some' && (
            <div className="split-some-picker">
              {people.map((p) => (
                <label key={p} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={sharedBy.includes(p)}
                    onChange={() => toggleShared(p)}
                  />
                  <span>{p}</span>
                </label>
              ))}
            </div>
          )}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={submit}
            disabled={
              !title.trim() ||
              !amount ||
              !Number.isFinite(parseFloat(amount.replace(',', '.'))) ||
              parseFloat(amount.replace(',', '.')) <= 0 ||
              effectiveSharedBy.length === 0
            }
          >
            {edit ? 'Save' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  )
}
