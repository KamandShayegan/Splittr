export type Bill = {
  id: string
  title?: string | null
  amountEur: number
  paidBy: string
  sharedBy: string[]
  createdAt: number
}

export type Trip = {
  id: string
  name: string
  people: string[]
  bills: Bill[]
  createdAt: number
  endedAt?: number
}

export type Settlement = {
  from: string
  to: string
  amount: number
}

export type Balance = {
  person: string
  balance: number
}
