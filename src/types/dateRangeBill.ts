export interface BillDateRange {
  from: string
  to: string
}

export interface DateRangeExpense {
  date: string
  amounts: number[]
}

export interface DateRangeExpenseRow extends DateRangeExpense {
  id: string
}

export interface DateRangeBillDraft {
  range: BillDateRange | null
  rows: DateRangeExpenseRow[]
}
