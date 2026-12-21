export interface ExpenseDetails {
  particulars: string
  quantity: number | null
  rate: number | null
  amount: number | null
  total: number | null
}

export interface ExpenseRow extends ExpenseDetails {
  id: string
}
