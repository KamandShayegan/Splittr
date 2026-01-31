import { useState, useCallback } from 'react'
import type { Bill } from './types'
import * as store from './store'

export function useStore() {
  const [, setVersion] = useState(0)
  const refresh = useCallback(() => setVersion((x) => x + 1), [])

  const trip = store.getCurrentTrip()
  const history = store.getTripHistory()
  const me = store.getMe()

  const createTrip = useCallback(
    (people: string[]) => {
      store.createTrip(people)
      refresh()
    },
    [refresh]
  )

  const setMe = useCallback(
    (person: string | null) => {
      store.setMe(person)
      refresh()
    },
    [refresh]
  )

  const addBill = useCallback(
    (bill: Omit<Bill, 'id' | 'createdAt'>) => {
      store.addBill(bill)
      refresh()
    },
    [refresh]
  )

  const updateBill = useCallback(
    (billId: string, patch: Partial<Omit<Bill, 'id' | 'createdAt'>>) => {
      store.updateBill(billId, patch)
      refresh()
    },
    [refresh]
  )

  const deleteBill = useCallback(
    (billId: string) => {
      store.deleteBill(billId)
      refresh()
    },
    [refresh]
  )

  const addPerson = useCallback(
    (name: string) => {
      store.addPerson(name)
      refresh()
    },
    [refresh]
  )

  const renamePerson = useCallback(
    (oldName: string, newName: string) => {
      store.renamePerson(oldName, newName)
      refresh()
    },
    [refresh]
  )

  const removePerson = useCallback(
    (name: string) => {
      store.removePerson(name)
      refresh()
    },
    [refresh]
  )

  const setTripName = useCallback(
    (name: string) => {
      store.setTripName(name)
      refresh()
    },
    [refresh]
  )

  const endTrip = useCallback(() => {
    store.endTrip()
    refresh()
  }, [refresh])

  return {
    trip,
    history,
    me,
    setMe,
    createTrip,
    addBill,
    updateBill,
    deleteBill,
    addPerson,
    renamePerson,
    removePerson,
    setTripName,
    endTrip,
  }
}
