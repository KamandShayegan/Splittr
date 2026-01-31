import { useState, useRef, useMemo } from 'react'
import { createPortal } from 'react-dom'
import type { Trip, Bill } from '../types'
import { useStore } from '../useStore'
import { computeBalances } from '../utils/settle'
import { BillRow } from './BillRow'
import { AddBillModal } from './AddBillModal'
import { PersonCircles } from './PersonCircles'
import { PersonDetailSheet } from './PersonDetailSheet'
import { EndTripModal } from './EndTripModal'

const LONG_PRESS_MS = 500

type Props = { trip: Trip; store: ReturnType<typeof useStore> }

export function TripScreen({ trip, store }: Props) {
  const {
    me,
    setMe,
    addBill,
    updateBill,
    deleteBill,
    addPerson,
    renamePerson,
    removePerson,
    endTrip,
  } = store

  const [showAddBill, setShowAddBill] = useState(false)
  const [editingBill, setEditingBill] = useState<Bill | null>(null)
  const [showEndTrip, setShowEndTrip] = useState(false)
  const [headerExpanded, setHeaderExpanded] = useState(false)
  const [showAddPerson, setShowAddPerson] = useState(false)
  const [newPersonName, setNewPersonName] = useState('')
  const [personMenuPerson, setPersonMenuPerson] = useState<string | null>(null)
  const [personRenameMode, setPersonRenameMode] = useState(false)
  const [personRenameValue, setPersonRenameValue] = useState('')
  const [personRemoveWarning, setPersonRemoveWarning] = useState<string | null>(null)
  const [personDetailPerson, setPersonDetailPerson] = useState<string | null>(null)
  const [showMePicker, setShowMePicker] = useState(false)
  const [openBillId, setOpenBillId] = useState<string | null>(null)
  const [billToDelete, setBillToDelete] = useState<Bill | null>(null)
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const ignoreNextClick = useRef(false)

  const openAddBill = () => {
    setEditingBill(null)
    setShowAddBill(true)
  }
  const openEditBill = (bill: Bill) => {
    setEditingBill(bill)
    setShowAddBill(true)
  }
  const closeAddBill = () => {
    setShowAddBill(false)
    setEditingBill(null)
  }
  const handleBillConfirm = (data: Omit<Bill, 'id' | 'createdAt'>) => {
    if (editingBill) {
      updateBill(editingBill.id, data)
    } else {
      addBill(data)
    }
    setOpenBillId(null)
    closeAddBill()
  }

  const submitAddPerson = () => {
    const name = newPersonName.trim()
    if (name && !trip.people.includes(name)) {
      addPerson(name)
      setNewPersonName('')
      setShowAddPerson(false)
    }
  }

  const openPersonMenu = (person: string) => {
    setPersonMenuPerson(person)
    setPersonRenameValue(person)
  }

  const closePersonMenu = () => {
    setPersonMenuPerson(null)
    setPersonRenameMode(false)
  }

  const handlePersonRenameSubmit = () => {
    if (!personMenuPerson) return
    const newName = personRenameValue.trim()
    if (newName && newName !== personMenuPerson && !trip.people.includes(newName)) {
      renamePerson(personMenuPerson, newName)
    }
    closePersonMenu()
  }

  const openRenameMode = () => {
    setPersonRenameValue(personMenuPerson ?? '')
    setPersonRenameMode(true)
  }

  const balances = useMemo(() => computeBalances(trip.people, trip.bills), [trip.people, trip.bills])

  const handlePersonRemoveClick = () => {
    if (!personMenuPerson) return
    if (trip.people.length <= 2) return
    const balance = balances.find((b) => b.person === personMenuPerson)?.balance ?? 0
    const isSettled = Math.abs(balance) < 0.001
    if (isSettled) {
      removePerson(personMenuPerson)
      closePersonMenu()
    } else {
      setPersonRemoveWarning(personMenuPerson)
    }
  }

  const confirmPersonRemove = () => {
    if (!personRemoveWarning) return
    removePerson(personRemoveWarning)
    setPersonRemoveWarning(null)
    setPersonDetailPerson(null)
    closePersonMenu()
  }

  const handlePersonCircleClick = (person: string) => {
    if (ignoreNextClick.current) {
      ignoreNextClick.current = false
      return
    }
    setPersonDetailPerson(person)
  }

  const handleDetailRenameSubmit = (newName: string) => {
    if (!personDetailPerson) return
    renamePerson(personDetailPerson, newName)
    setPersonDetailPerson(newName)
  }

  const handleDetailRemove = (person: string) => {
    if (trip.people.length <= 2) return
    const balance = balances.find((b) => b.person === person)?.balance ?? 0
    const isSettled = Math.abs(balance) < 0.001
    if (isSettled) {
      removePerson(person)
      setPersonDetailPerson(null)
    } else {
      setPersonRemoveWarning(person)
    }
  }

  const handlePersonChipTouchStart = (person: string) => {
    longPressTimer.current = setTimeout(() => {
      longPressTimer.current = null
      ignoreNextClick.current = true
      openPersonMenu(person)
    }, LONG_PRESS_MS)
  }

  const handlePersonChipTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  const handlePersonChipTouchMove = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  return (
    <div className="screen trip-screen">
      <header
        className={`trip-header ${headerExpanded ? 'trip-header--expanded' : ''}`}
        onClick={() => setHeaderExpanded((prev) => !prev)}
      >
        <div className="trip-header-top">
          <div className="trip-title">
            <span className="trip-name-display">{trip.name || 'Name this trip'}</span>
          </div>
          <div className="trip-header-actions" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={() => setShowAddPerson(true)}
              aria-label="Add person"
            >
              <svg className="trip-header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" />
                <line x1="22" y1="11" x2="16" y2="11" />
              </svg>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-icon"
              onClick={openAddBill}
              aria-label="Add bill"
            >
              <svg className="trip-header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        </div>
        <div className={`trip-header-end ${headerExpanded ? 'trip-header-end--visible' : ''}`}>
          <button
            type="button"
            className="btn btn-danger trip-header-end-btn"
            onClick={(e) => {
              e.stopPropagation()
              setShowEndTrip(true)
            }}
          >
            End trip
          </button>
        </div>
      </header>

      <section className="person-circles-section">
        <div className="me-greeting">
          {me ? (
            <>
              <span className="me-greeting-text">Hi, {me}!</span>
              <button
                type="button"
                className="me-greeting-change"
                onClick={() => setShowMePicker(true)}
                aria-label="Change who you are"
              >
                not {me}?
              </button>
            </>
          ) : (
            <button
              type="button"
              className="me-greeting-choose"
              onClick={() => setShowMePicker(true)}
              aria-label="Choose who you are"
            >
              Who are you? (choose)
            </button>
          )}
        </div>
        <PersonCircles
          trip={trip}
          onSelectPerson={handlePersonCircleClick}
          onLongPressPerson={openPersonMenu}
          onTouchStart={handlePersonChipTouchStart}
          onTouchEnd={handlePersonChipTouchEnd}
          onTouchMove={handlePersonChipTouchMove}
        />
      </section>

      {showMePicker && (
        <div
          className="me-picker-overlay"
          onClick={() => setShowMePicker(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Choose who you are"
        >
          <div className="me-picker" onClick={(e) => e.stopPropagation()}>
            <p className="me-picker-title">Who are you?</p>
            <ul className="me-picker-list">
              {trip.people.map((person) => (
                <li key={person}>
                  <button
                    type="button"
                    className="me-picker-option"
                    onClick={() => {
                      setMe(person)
                      setShowMePicker(false)
                    }}
                  >
                    I&apos;m {person}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-secondary btn-small me-picker-cancel" onClick={() => setShowMePicker(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="expense-history-wrap">
        <section className="expense-history-card">
          <h2 className="expense-history-title">Expenses history</h2>
          <div className="expense-history-scroll">
          {trip.bills.length === 0 ? (
            <div className="expense-history-empty">
              <p className="empty-hint">No bills yet.</p>
              <button
                type="button"
                className="btn btn-primary btn-icon expense-history-empty-btn"
                onClick={openAddBill}
                aria-label="Add bill"
              >
                <svg className="trip-header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </button>
              <p className="empty-hint-sub">Tap to add your first expense</p>
            </div>
          ) : (
            <div className="bill-list">
              {[...trip.bills]
                .sort((a, b) => b.createdAt - a.createdAt)
                .map((bill, i) => (
                  <BillRow
                    key={bill.id}
                    bill={bill}
                    billIndex={i + 1}
                    isOpen={openBillId === bill.id}
                    onOpenChange={(open) => setOpenBillId(open ? bill.id : null)}
                    onEdit={() => openEditBill(bill)}
                    onDelete={() => setBillToDelete(bill)}
                  />
                ))}
            </div>
          )}
          </div>
        </section>
      </div>

      {personDetailPerson && (
        <PersonDetailSheet
          person={personDetailPerson}
          trip={trip}
          onClose={() => setPersonDetailPerson(null)}
          onRenameSubmit={handleDetailRenameSubmit}
          onRemove={() => handleDetailRemove(personDetailPerson)}
        />
      )}

      {billToDelete && (
        <div
          className="person-menu-overlay"
          onClick={() => setBillToDelete(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Delete expense confirmation"
        >
          <div className="person-menu confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="person-menu-title">
              Delete &quot;{billToDelete.title?.trim() || `Bill #${billToDelete.id.slice(0, 6)}`}&quot;?
            </h3>
            <p className="person-remove-warning-text">This cannot be undone.</p>
            <div className="person-menu-actions">
              <button type="button" className="btn btn-secondary person-menu-btn" onClick={() => setBillToDelete(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger person-menu-btn"
                onClick={() => {
                  deleteBill(billToDelete.id)
                  setBillToDelete(null)
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {personRemoveWarning &&
        createPortal(
          <div
            className="person-menu-overlay person-remove-warning-overlay"
            onClick={() => setPersonRemoveWarning(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Remove person warning"
          >
            <div className="person-menu person-remove-warning" onClick={(e) => e.stopPropagation()}>
              <h3 className="person-menu-title">Remove {personRemoveWarning}?</h3>
              <p className="person-remove-warning-text">
                This person has unsettled balances. Removing them will mess up the split.
              </p>
              <div className="person-menu-actions">
                <button type="button" className="btn btn-secondary person-menu-btn" onClick={() => setPersonRemoveWarning(null)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-danger person-menu-btn" onClick={confirmPersonRemove}>
                  Remove anyway
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {personMenuPerson && (
        <div
          className="person-menu-overlay"
          onClick={closePersonMenu}
          role="dialog"
          aria-modal="true"
          aria-label="Person options"
        >
          <div className="person-menu" onClick={(e) => e.stopPropagation()}>
            <h3 className="person-menu-title">{personMenuPerson}</h3>
            {personRenameMode ? (
              <div className="person-menu-rename">
                <input
                  type="text"
                  className="input"
                  value={personRenameValue}
                  onChange={(e) => setPersonRenameValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handlePersonRenameSubmit()}
                  placeholder="New name"
                  autoFocus
                />
                <div className="person-menu-rename-actions">
                  <button type="button" className="btn btn-secondary btn-small" onClick={() => setPersonRenameMode(false)}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-small"
                    onClick={handlePersonRenameSubmit}
                    disabled={
                      !personRenameValue.trim() ||
                      personRenameValue.trim() === personMenuPerson ||
                      (trip.people.includes(personRenameValue.trim()) && personRenameValue.trim() !== personMenuPerson)
                    }
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <div className="person-menu-actions">
                <button type="button" className="btn btn-primary person-menu-btn" onClick={() => { setMe(personMenuPerson); closePersonMenu(); }}>
                  Set as me
                </button>
                <button type="button" className="btn btn-secondary person-menu-btn" onClick={openRenameMode}>
                  Rename this person
                </button>
                <button
                  type="button"
                  className="btn btn-danger person-menu-btn"
                  onClick={handlePersonRemoveClick}
                  disabled={trip.people.length <= 2}
                  title={trip.people.length <= 2 ? 'Need at least 2 people' : undefined}
                >
                  Remove from trip
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showAddPerson && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddPerson(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Add person"
        >
          <div className="modal add-person-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Add person</h3>
            <div className="field">
              <label htmlFor="add-person-name">Name</label>
              <input
                id="add-person-name"
                type="text"
                className="input"
                placeholder="New person name"
                value={newPersonName}
                onChange={(e) => setNewPersonName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitAddPerson()}
                autoFocus
              />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowAddPerson(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={submitAddPerson}>
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddBill && (
        <AddBillModal
          key={editingBill ? editingBill.id : 'add'}
          people={trip.people}
          billsCount={trip.bills.length}
          me={me}
          editBillIndex={
            editingBill ? trip.bills.findIndex((b) => b.id === editingBill.id) + 1 : 1
          }
          onConfirm={handleBillConfirm}
          onClose={closeAddBill}
          edit={editingBill}
        />
      )}
      {showEndTrip && (
        <EndTripModal
          trip={trip}
          onConfirm={() => {
            endTrip()
            setShowEndTrip(false)
          }}
          onClose={() => setShowEndTrip(false)}
        />
      )}
    </div>
  )
}
