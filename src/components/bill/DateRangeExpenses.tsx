import { useRef, useState } from 'react'
import { CalendarDays, ClipboardList, Pencil, Plus, Trash2 } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { DeleteExpenseDialog } from '@/components/expenses/DeleteExpenseDialog'
import { Button } from '@/components/ui/button'
import type { NotificationMessage } from '@/components/ui/notification'
import { useDateRangeBillDraft } from '@/hooks/useDateRangeBillDraft'
import { formatDateRangeAmount, sumExpenseAmounts } from '@/lib/dateRangeBill'
import { formatExpenseDate } from '@/lib/expenseDate'
import type { DateRangeExpense, DateRangeExpenseRow } from '@/types/dateRangeBill'
import { BillDateRangeDialog } from './BillDateRangeDialog'
import { DateRangeBillPreview } from './DateRangeBillPreview'
import { DateRangeExpenseDialog } from './DateRangeExpenseDialog'
import { ResetBillDialog } from './ResetBillDialog'

export function DateRangeExpenses({ onNotify }: { onNotify: (message: string, kind: NotificationMessage['kind']) => void }) {
  const { draft, storageError, updateDraft, resetDraft } = useDateRangeBillDraft()
  const { range, rows } = draft
  const grandTotal = rows.reduce((total, row) => total + sumExpenseAmounts(row.amounts), 0)
  const [datesOpen, setDatesOpen] = useState(false)
  const [rowOpen, setRowOpen] = useState(false)
  const [rowFormVersion, setRowFormVersion] = useState(0)
  const [editingRow, setEditingRow] = useState<DateRangeExpenseRow | null>(null)
  const [deletingRow, setDeletingRow] = useState<DateRangeExpenseRow | null>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const rowAction = useRef<HTMLButtonElement>(null)

  function addRow(row: DateRangeExpense) {
    const id = crypto.getRandomValues(new Uint32Array(4)).join('-')
    updateDraft((draft) => ({ ...draft, rows: [...draft.rows, { ...row, id }] }))
    setRowOpen(false)
  }

  function editRow(id: string, expense: DateRangeExpense) {
    updateDraft((draft) => ({
      ...draft,
      rows: draft.rows.map((row) => row.id === id ? { id, ...expense } : row),
    }))
    setEditingRow(null)
  }

  function deleteRow(id: string) {
    updateDraft((draft) => ({ ...draft, rows: draft.rows.filter((row) => row.id !== id) }))
    setDeletingRow(null)
  }

  function restoreRowFocus() {
    if (rowAction.current?.isConnected) rowAction.current.focus()
    else addButton.current?.focus()
  }

  function resetExpenses() {
    if (!resetDraft()) return

    setRowFormVersion((version) => version + 1)
    onNotify('Date range expenses reset.', 'success')
  }

  return (
    <section aria-labelledby="date-range-bill-heading" className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f4efe3] text-[#8a6726]">
            <ClipboardList aria-hidden="true" className="size-5" />
          </span>
          <h2 id="date-range-bill-heading" className="text-xl font-semibold tracking-tight">
            Expenses
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <Dialog.Root open={datesOpen} onOpenChange={setDatesOpen}>
            <Dialog.Trigger asChild>
              <Button type="button" variant="outline" className="h-11 gap-2 px-4 text-base">
                <CalendarDays aria-hidden="true" className="size-5" />
                Date
              </Button>
            </Dialog.Trigger>
            {datesOpen && (
              <BillDateRangeDialog
                range={range}
                onSave={(dates) => {
                  updateDraft((draft) => ({ ...draft, range: dates }))
                  setDatesOpen(false)
                }}
              />
            )}
          </Dialog.Root>
          <Dialog.Root open={rowOpen} onOpenChange={setRowOpen}>
            <Dialog.Trigger asChild>
              <Button ref={addButton} type="button" className="h-11 gap-2 px-4 text-base">
                <Plus aria-hidden="true" className="size-5" />
                Add Row
              </Button>
            </Dialog.Trigger>
            <DateRangeExpenseDialog key={rowFormVersion} onSave={addRow} />
          </Dialog.Root>
          <ResetBillDialog scope="date-range" onConfirm={resetExpenses} />
        </div>
      </div>

      {storageError && (
        <p role="alert" className="px-4 pb-4 text-sm text-destructive sm:px-6">{storageError}</p>
      )}

      {range && (
        <p role="status" className="px-4 pb-4 text-sm text-muted-foreground sm:px-6">
          Bill dates <span className="ml-1 font-medium text-foreground tabular-nums">{formatExpenseDate(range.from)} – {formatExpenseDate(range.to)}</span>
        </p>
      )}

      <table aria-labelledby="date-range-bill-heading" className="w-full table-fixed border-t text-left text-sm">
        <thead className="bg-[#f7f6f3] text-[#55534e]">
          <tr>
            <th scope="col" className="w-[88px] px-1.5 py-3 font-semibold sm:w-[22%] sm:px-6">Date</th>
            <th scope="col" className="px-2 py-3 font-semibold sm:px-6">Details</th>
            <th scope="col" className="w-[66px] px-1.5 py-3 text-right font-semibold sm:w-[20%] sm:px-6">Amount</th>
            <th scope="col" className="w-20 px-1 py-3 text-center font-semibold sm:w-28">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr className="border-t">
              <td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">
                No rows added yet.
              </td>
            </tr>
          ) : rows.map((row, index) => {
            const date = formatExpenseDate(row.date)
            const total = sumExpenseAmounts(row.amounts)

            return (
              <tr key={row.id} className="border-t">
                <td className="px-1.5 py-3 align-middle tabular-nums whitespace-nowrap sm:px-6">{date}</td>
                <td className="px-2 py-3 align-middle sm:px-6">
                  <div
                    role="region"
                    aria-label={`Expense details for ${date}`}
                    tabIndex={0}
                    className="w-full overflow-x-auto overscroll-x-contain rounded-sm tabular-nums whitespace-nowrap focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {row.amounts.join(' + ')}
                  </div>
                </td>
                <td className="px-1.5 py-3 text-right align-middle font-medium tabular-nums wrap-anywhere sm:px-6">
                  {formatDateRangeAmount(total)}
                </td>
                <td className="px-1 py-1 align-middle">
                  <div className="flex justify-center sm:gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Edit date-range expense row ${index + 1}`}
                      className="h-11 w-9 sm:size-11"
                      onClick={(event) => {
                        rowAction.current = event.currentTarget
                        setEditingRow(row)
                      }}
                    >
                      <Pencil aria-hidden="true" className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Delete date-range expense row ${index + 1}`}
                      className="h-11 w-9 text-destructive hover:text-destructive sm:size-11"
                      onClick={(event) => {
                        rowAction.current = event.currentTarget
                        setDeletingRow(row)
                      }}
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <div role="status" className="flex items-baseline justify-between gap-3 border-t bg-[#f7f6f3] px-4 py-4 sm:px-6">
        <span className="font-semibold">Grand Total</span>
        <span className="min-w-0 text-right text-lg font-bold tabular-nums wrap-anywhere">
          {Number.isFinite(grandTotal) ? formatDateRangeAmount(grandTotal) : '—'}
        </span>
      </div>

      <div className="flex justify-end border-t p-4 sm:p-6">
        <DateRangeBillPreview draft={draft} grandTotal={grandTotal} onNotify={onNotify} />
      </div>

      {editingRow && (
        <Dialog.Root open onOpenChange={(open) => { if (!open) setEditingRow(null) }}>
          <DateRangeExpenseDialog
            row={editingRow}
            onSave={(expense) => editRow(editingRow.id, expense)}
            onRestoreFocus={restoreRowFocus}
          />
        </Dialog.Root>
      )}
      {deletingRow && (
        <DeleteExpenseDialog
          serialNumber={rows.findIndex((row) => row.id === deletingRow.id) + 1}
          onConfirm={() => deleteRow(deletingRow.id)}
          onClose={() => setDeletingRow(null)}
          onRestoreFocus={restoreRowFocus}
        />
      )}
    </section>
  )
}
