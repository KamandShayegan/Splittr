import { useRef, useState } from 'react'
import type { Bill } from '../types'

const ACTIONS_WIDTH = 120

type Props = {
  bill: Bill
  billIndex: number
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onEdit: () => void
  onDelete: () => void
}

function PencilIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  )
}

function formatBillDate(createdAt: number): string {
  const d = new Date(createdAt)
  return d.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function BillRow({ bill, billIndex, isOpen, onOpenChange, onEdit, onDelete }: Props) {
  const share = bill.amountEur / bill.sharedBy.length
  const displayTitle = bill.title?.trim() || `Bill #${billIndex}`

  const [dragX, setDragX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const startX = useRef<number | null>(null)
  const startOpen = useRef(false)

  const updateDrag = (currentX: number) => {
    if (startX.current === null) return
    const delta = startX.current - currentX
    if (startOpen.current) {
      setDragX(Math.min(ACTIONS_WIDTH, Math.max(0, -delta)))
    } else {
      setDragX(Math.max(-ACTIONS_WIDTH, -delta))
    }
  }

  const endDrag = () => {
    if (startX.current === null) return
    if (startOpen.current) {
      /* Card was open: large dragX = swiped right to close → close it */
      onOpenChange(dragX < ACTIONS_WIDTH / 2)
    } else {
      /* Card was closed: large -dragX = swiped left to open → open it */
      onOpenChange(-dragX > ACTIONS_WIDTH / 2)
    }
    setDragX(0)
    setIsDragging(false)
    startX.current = null
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX
    startOpen.current = isOpen
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    updateDrag(e.touches[0].clientX)
  }

  const handleTouchEnd = () => endDrag()

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    startX.current = e.clientX
    startOpen.current = isOpen
    setIsDragging(true)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) updateDrag(e.clientX)
  }

  const handleMouseUp = () => endDrag()

  const translateX = (isOpen ? -ACTIONS_WIDTH : 0) + (isDragging ? dragX : 0)

  return (
    <article
      className="bill-card"
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onMouseLeave={isDragging ? handleMouseUp : undefined}
      onMouseUp={isDragging ? handleMouseUp : undefined}
      onMouseMove={isDragging ? handleMouseMove : undefined}
    >
      <div
        className={`bill-card-slider ${isDragging ? 'bill-card-slider--dragging' : ''}`}
        style={{ transform: `translateX(${translateX}px)` }}
        onTouchStart={handleTouchStart}
        onMouseDown={handleMouseDown}
      >
        <div className="bill-card-content">
          <div className="bill-card-main">
            <span className="bill-card-title">{displayTitle}</span>
            <span className="bill-card-amount">€{bill.amountEur.toFixed(2)}</span>
          </div>
          <span className="bill-card-detail">
            {bill.paidBy} paid · €{share.toFixed(2)} each
          </span>
          <span className="bill-card-date">{formatBillDate(bill.createdAt)}</span>
        </div>
        <div className="bill-card-actions">
          <button
            type="button"
            className="bill-card-action bill-card-action-edit"
            onClick={onEdit}
            title="Edit"
            aria-label="Edit bill"
          >
            <PencilIcon />
          </button>
          <button
            type="button"
            className="bill-card-action bill-card-action-delete"
            onClick={onDelete}
            title="Delete"
            aria-label="Delete bill"
          >
            <TrashIcon />
          </button>
        </div>
      </div>
    </article>
  )
}
