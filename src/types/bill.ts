import type { ExpenseRow } from './expense'

export interface Customer {
  name: string
  mobile: string
  address: string
}

export interface BillDraft {
  customer: Customer
  rows: ExpenseRow[]
  received: string
}
