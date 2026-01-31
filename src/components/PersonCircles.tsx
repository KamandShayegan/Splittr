import { useMemo } from 'react'
import { computeBalances } from '../utils/settle'
import type { Trip } from '../types'

type Props = {
  trip: Trip
  onSelectPerson: (person: string) => void
  onLongPressPerson: (person: string) => void
  onTouchStart?: (person: string) => void
  onTouchEnd?: () => void
  onTouchMove?: () => void
}

function balanceVariant(balance: number): 'positive' | 'negative' | 'zero' {
  if (balance > 0.001) return 'positive'
  if (balance < -0.001) return 'negative'
  return 'zero'
}

export function PersonCircles({
  trip,
  onSelectPerson,
  onLongPressPerson,
  onTouchStart,
  onTouchEnd,
  onTouchMove,
}: Props) {
  const balances = useMemo(() => computeBalances(trip.people, trip.bills), [trip.people, trip.bills])

  return (
    <div className="person-circles">
      {balances.map(({ person, balance }, i) => {
        const variant = balanceVariant(balance)
        const initial = person.charAt(0).toUpperCase()
        return (
          <button
            key={person}
            type="button"
            className={`person-circle person-circle--${variant}`}
            onClick={() => onSelectPerson(person)}
            onContextMenu={(e) => {
              e.preventDefault()
              onLongPressPerson(person)
            }}
            onTouchStart={() => onTouchStart?.(person)}
            onTouchEnd={onTouchEnd}
            onTouchMove={onTouchMove}
            style={{ animationDelay: `${i * 0.06}s` }}
            title={person}
          >
            <span className="person-circle-initial">{initial}</span>
            <span className="person-circle-name">{person}</span>
          </button>
        )
      })}
    </div>
  )
}
