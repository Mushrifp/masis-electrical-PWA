import { useRef, useState } from 'react'
import { ClipboardList, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatExpenseDate } from '@/lib/expenseDate'
import { ExpenseDialog } from './ExpenseDialog'
import { DeleteExpenseDialog } from './DeleteExpenseDialog'
import type { ExpenseDetails, ExpenseRow } from '@/types/expense'

interface ExpenseTableProps {
  rows: ExpenseRow[]
  onAdd: (details: ExpenseDetails) => void
  onEdit: (id: string, details: ExpenseDetails) => void
  onDelete: (id: string) => void
}

type RowDialog = { mode: 'add' } | { mode: 'edit'; row: ExpenseRow }

export function ExpenseTable({ rows, onAdd, onEdit, onDelete }: ExpenseTableProps) {
  const [rowDialog, setRowDialog] = useState<RowDialog | null>(null)
  const [deleteRow, setDeleteRow] = useState<ExpenseRow | null>(null)
  const addButton = useRef<HTMLButtonElement>(null)
  const dialogTrigger = useRef<HTMLButtonElement>(null)

  function restoreFocus() {
    const trigger = dialogTrigger.current
    if (trigger?.isConnected) {
      trigger.focus()
    } else {
      addButton.current?.focus()
    }
  }

  function saveRow(details: ExpenseDetails) {
    if (rowDialog?.mode === 'edit') {
      onEdit(rowDialog.row.id, details)
    } else {
      onAdd(details)
    }
    setRowDialog(null)
  }

  function confirmDelete() {
    if (!deleteRow) return
    onDelete(deleteRow.id)
    setDeleteRow(null)
  }

  return (
    <section aria-labelledby="expenses-heading" className="min-w-0 rounded-xl border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f4efe3] text-[#8a6726]">
            <ClipboardList aria-hidden="true" className="size-5" />
          </span>
          <h2 id="expenses-heading" className="text-xl font-semibold tracking-tight">
            Expenses
          </h2>
        </div>
        <Button
          ref={addButton}
          type="button"
          className="h-11 gap-2 px-4 text-base"
          onClick={(event) => {
            dialogTrigger.current = event.currentTarget
            setRowDialog({ mode: 'add' })
          }}
        >
          <Plus aria-hidden="true" className="size-5" />
          Add Row
        </Button>
      </div>

      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Expense table">
        <table className="w-full min-w-[620px] border-y text-left text-sm">
          <thead className="bg-[#f7f6f3] text-[#55534e]">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap sm:pl-6">SL No.</th>
              <th scope="col" className="w-px px-2 py-3 font-semibold whitespace-nowrap">Date</th>
              <th scope="col" className="w-px px-2 py-3 text-right font-semibold whitespace-nowrap">Quantity</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Rate</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Amount</th>
              <th scope="col" className="px-3 py-3 text-right font-semibold">Total</th>
              {rows.length > 0 && (
                <th scope="col" className="sticky right-0 border-l bg-[#f7f6f3] px-3 py-3 text-center font-semibold">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className="border-t">
                <td className="px-4 py-3 align-top tabular-nums sm:pl-6">{index + 1}</td>
                <td className="w-px px-2 py-3 align-top">
                  <span className="block w-max max-w-[110px] whitespace-pre-wrap wrap-anywhere">{formatExpenseDate(row.particulars) || '—'}</span>
                </td>
                <td className="w-px px-2 py-3 text-right align-top tabular-nums whitespace-nowrap">{row.quantity ?? '—'}</td>
                <td className="px-3 py-3 text-right align-top tabular-nums">{row.rate ?? '—'}</td>
                <td className="px-3 py-3 text-right align-top tabular-nums">{row.amount ?? '—'}</td>
                <td className="px-3 py-3 text-right align-top font-medium tabular-nums">{row.total ?? '—'}</td>
                <td className="sticky right-0 border-l bg-card px-2 py-1.5 align-top">
                  <div className="flex justify-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      className="size-11"
                      aria-label={'Edit row ' + (index + 1)}
                      onClick={(event) => {
                        dialogTrigger.current = event.currentTarget
                        setRowDialog({ mode: 'edit', row })
                      }}
                    >
                      <Pencil aria-hidden="true" className="size-5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="size-11 text-destructive hover:bg-red-50 hover:text-destructive"
                      aria-label={'Delete row ' + (index + 1)}
                      onClick={(event) => {
                        dialogTrigger.current = event.currentTarget
                        setDeleteRow(row)
                      }}
                    >
                      <Trash2 aria-hidden="true" className="size-5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && (
        <div className="flex flex-col items-center gap-2 px-4 py-9 text-center sm:py-12">
          <ClipboardList className="mb-1 size-8 text-[#a6a29a]" aria-hidden="true" />
          <p className="text-base font-medium">No expenses added yet</p>
          <p className="text-sm text-muted-foreground">Use Add Row to record an expense.</p>
        </div>
      )}

      {rowDialog && (
        <ExpenseDialog
          row={rowDialog.mode === 'edit' ? rowDialog.row : null}
          onSave={saveRow}
          onClose={() => setRowDialog(null)}
          onRestoreFocus={restoreFocus}
        />
      )}
      {deleteRow && (
        <DeleteExpenseDialog
          serialNumber={rows.findIndex((row) => row.id === deleteRow.id) + 1}
          onConfirm={confirmDelete}
          onClose={() => setDeleteRow(null)}
          onRestoreFocus={restoreFocus}
        />
      )}
    </section>
  )
}
