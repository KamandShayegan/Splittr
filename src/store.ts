import type { Trip, Bill } from './types'
import { id } from './utils/id'

const KEY_TRIP = 'splittr_current_trip'
const KEY_HISTORY = 'splittr_trip_history'
const KEY_ME = 'splittr_me'

function read<T>(key: string, fallback: T): T {
  try {
    const s = localStorage.getItem(key)
    if (!s) return fallback
    return JSON.parse(s) as T
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (_) {}
}

export function getCurrentTrip(): Trip | null {
  return read(KEY_TRIP, null)
}

export function setCurrentTrip(trip: Trip | null) {
  write(KEY_TRIP, trip)
}

export function getTripHistory(): Trip[] {
  return read(KEY_HISTORY, [])
}

export function addTripToHistory(trip: Trip) {
  const list = getTripHistory()
  list.unshift({ ...trip, endedAt: Date.now() })
  write(KEY_HISTORY, list.slice(0, 100))
}

export function getMe(): string | null {
  return read(KEY_ME, null)
}

export function setMe(person: string | null) {
  write(KEY_ME, person)
}

export function createTrip(people: string[]): Trip {
  const trip: Trip = {
    id: id(),
    name: '',
    people: [...people],
    bills: [],
    createdAt: Date.now(),
  }
  setCurrentTrip(trip)
  return trip
}

export function updateTrip(updater: (t: Trip) => Trip) {
  const t = getCurrentTrip()
  if (!t) return
  setCurrentTrip(updater(t))
}

export function addBill(bill: Omit<Bill, 'id' | 'createdAt'>) {
  updateTrip((t) => ({
    ...t,
    bills: [
      ...t.bills,
      {
        ...bill,
        id: id(),
        createdAt: Date.now(),
      },
    ],
  }))
}

export function updateBill(billId: string, patch: Partial<Omit<Bill, 'id' | 'createdAt'>>) {
  updateTrip((t) => ({
    ...t,
    bills: t.bills.map((b) => (b.id === billId ? { ...b, ...patch } : b)),
  }))
}

export function deleteBill(billId: string) {
  updateTrip((t) => ({
    ...t,
    bills: t.bills.filter((b) => b.id !== billId),
  }))
}

export function addPerson(name: string) {
  updateTrip((t) => ({
    ...t,
    people: t.people.includes(name) ? t.people : [...t.people, name],
  }))
}

export function renamePerson(oldName: string, newName: string) {
  const trimmed = newName.trim()
  if (!trimmed || trimmed === oldName) return
  updateTrip((t) => {
    if (!t.people.includes(oldName) || (t.people.includes(trimmed) && trimmed !== oldName)) return t
    return {
      ...t,
      people: t.people.map((p) => (p === oldName ? trimmed : p)),
      bills: t.bills.map((b) => ({
        ...b,
        paidBy: b.paidBy === oldName ? trimmed : b.paidBy,
        sharedBy: b.sharedBy.map((s) => (s === oldName ? trimmed : s)),
      })),
    }
  })
  if (getMe() === oldName) setMe(trimmed)
}

export function removePerson(name: string) {
  updateTrip((t) => {
    const people = t.people.filter((p) => p !== name)
    if (people.length < 2) return t
    const firstRemaining = people[0]
    const bills = t.bills
      .map((b) => {
        const paidBy = b.paidBy === name ? firstRemaining : b.paidBy
        const sharedBy = b.sharedBy.filter((s) => s !== name)
        if (sharedBy.length === 0) return { ...b, paidBy, sharedBy: [paidBy] }
        return { ...b, paidBy, sharedBy }
      })
      .filter((b) => b.sharedBy.length > 0)
    return { ...t, people, bills }
  })
  const currentMe = getMe()
  if (currentMe === name) setMe(null)
}

export function setTripName(name: string) {
  updateTrip((t) => ({ ...t, name }))
}

export function endTrip() {
  const t = getCurrentTrip()
  if (!t) return
  addTripToHistory(t)
  setCurrentTrip(null)
  setMe(null)
}
