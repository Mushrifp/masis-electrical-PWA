import { useRef, useState } from 'react'
import type { BillDraft } from '@/types/bill'
import type { ExpenseRow } from '@/types/expense'

const STORAGE_KEY = 'masis:bill-draft:v1'

interface DraftState {
  draft: BillDraft
  storageError: string | null
}

function emptyDraft(): BillDraft {
  return {
    customer: { name: '', mobile: '', address: '' },
    rows: [],
    received: '',
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isOptionalNumber(value: unknown): boolean {
  return value === null || (typeof value === 'number' && Number.isFinite(value))
}

function isExpenseRow(value: unknown): value is ExpenseRow {
  return isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.particulars === 'string' &&
    isOptionalNumber(value.quantity) &&
    isOptionalNumber(value.rate) &&
    isOptionalNumber(value.amount) &&
    isOptionalNumber(value.total)
}

function isBillDraft(value: unknown): value is BillDraft {
  if (!isRecord(value) || !isRecord(value.customer)) return false

  return typeof value.customer.name === 'string' &&
    typeof value.customer.mobile === 'string' &&
    typeof value.customer.address === 'string' &&
    typeof value.received === 'string' &&
    Array.isArray(value.rows) &&
    value.rows.every(isExpenseRow)
}

function readDraft(): DraftState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === null) return { draft: emptyDraft(), storageError: null }

    const parsed: unknown = JSON.parse(saved)
    if (isBillDraft(parsed)) return { draft: parsed, storageError: null }
  } catch {
    // Show a recovery message for unavailable storage or an unreadable draft.
  }

  return {
    draft: emptyDraft(),
    storageError: 'The saved bill could not be loaded. Check whether browser storage is available.',
  }
}

function isEmptyDraft(draft: BillDraft): boolean {
  return draft.rows.length === 0 &&
    draft.received === '' &&
    Object.values(draft.customer).every((value) => value === '')
}

export function useBillDraft() {
  const [state, setState] = useState(readDraft)
  const currentDraft = useRef(state.draft)

  function updateDraft(update: (draft: BillDraft) => BillDraft): boolean {
    const draft = update(currentDraft.current)
    currentDraft.current = draft
    const empty = isEmptyDraft(draft)

    try {
      if (empty) {
        localStorage.removeItem(STORAGE_KEY)
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
      }
      setState({ draft, storageError: null })
      return true
    } catch {
      setState({
        draft,
        storageError: empty
          ? 'The saved bill could not be cleared. Try Reset again.'
          : 'Changes could not be saved on this device. They may be lost when you close or reload the app.',
      })
      return false
    }
  }

  function resetDraft() {
    return updateDraft(() => emptyDraft())
  }

  return { ...state, updateDraft, resetDraft }
}
