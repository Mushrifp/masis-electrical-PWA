import { useRef, useState } from 'react'
import { toDateInputValue } from '@/lib/expenseDate'
import type { BillDateRange, DateRangeBillDraft, DateRangeExpenseRow } from '@/types/dateRangeBill'

const storageKey = 'masis:date-range-bill-draft:v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && value !== '' && toDateInputValue(value) === value
}

function isRange(value: unknown): value is BillDateRange | null {
  return value === null || (isRecord(value) && isDate(value.from) && isDate(value.to) && value.from <= value.to)
}

function isExpenseRow(value: unknown): value is DateRangeExpenseRow {
  if (!isRecord(value) || typeof value.id !== 'string' || !isDate(value.date) || !Array.isArray(value.amounts)) return false

  const amounts: unknown[] = value.amounts
  return amounts.length > 0 && amounts.every((amount): amount is number =>
    typeof amount === 'number' && Number.isFinite(amount) && amount > 0,
  ) && Number.isFinite(amounts.reduce((sum, amount) => sum + amount, 0))
}

function readDraft(): { draft: DateRangeBillDraft; storageError: string | null } {
  const emptyDraft = { range: null, rows: [] }
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved === null) return { draft: emptyDraft, storageError: null }

    const parsed: unknown = JSON.parse(saved)
    if (isRecord(parsed) && isRange(parsed.range) && Array.isArray(parsed.rows) && parsed.rows.every(isExpenseRow)) {
      return { draft: { range: parsed.range, rows: parsed.rows }, storageError: null }
    }
  } catch {
    // Keep the section usable when browser storage is unavailable.
  }

  return { draft: emptyDraft, storageError: 'The saved dates and expenses could not be loaded.' }
}

export function useDateRangeBillDraft() {
  const [state, setState] = useState(readDraft)
  const currentDraft = useRef(state.draft)

  function updateDraft(update: (draft: DateRangeBillDraft) => DateRangeBillDraft) {
    const draft = update(currentDraft.current)
    currentDraft.current = draft
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft))
      setState({ draft, storageError: null })
    } catch {
      setState({ draft, storageError: 'Changes could not be saved on this device and may be lost when you reload.' })
    }
  }

  function resetDraft(): boolean {
    try {
      localStorage.removeItem(storageKey)
    } catch {
      setState({ draft: currentDraft.current, storageError: 'The saved dates and expenses could not be cleared.' })
      return false
    }

    const draft = { range: null, rows: [] }
    currentDraft.current = draft
    setState({ draft, storageError: null })
    return true
  }

  return { ...state, updateDraft, resetDraft }
}
