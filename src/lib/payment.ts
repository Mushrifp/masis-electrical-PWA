import type { ExpenseRow } from '@/types/expense'

export function calculatePaymentSummary(rows: ExpenseRow[], received: string) {
  const subtotal = rows.reduce((sum, row) => sum + (row.total ?? 0), 0)
  const receivedAmount = Number(received)
  const remainingBalance = subtotal - receivedAmount

  return {
    subtotal: Number.isFinite(subtotal) ? subtotal : null,
    remainingBalance: Number.isFinite(remainingBalance) ? Math.max(0, remainingBalance) : null,
  }
}

export function formatPaymentAmount(amount: number | null) {
  if (amount === null) return '—'

  const formatted = amount.toFixed(2)
  return formatted === '-0.00' ? '0.00' : formatted
}
