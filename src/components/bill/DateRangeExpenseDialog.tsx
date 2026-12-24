import { useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { sumExpenseAmounts } from '@/lib/dateRangeBill'
import type { DateRangeExpense } from '@/types/dateRangeBill'

interface DateRangeExpenseDialogProps {
  row?: DateRangeExpense
  onSave: (row: DateRangeExpense) => void
  onRestoreFocus?: () => void
}

export function DateRangeExpenseDialog({ row, onSave, onRestoreFocus }: DateRangeExpenseDialogProps) {
  const [expenseDate, setExpenseDate] = useState(row?.date ?? '')
  const [amount, setAmount] = useState('')
  const [amounts, setAmounts] = useState<number[]>(row?.amounts ?? [])
  const [amountError, setAmountError] = useState('')
  const amountInput = useRef<HTMLInputElement>(null)

  function readAmount() {
    const value = Number(amount)

    if (!Number.isFinite(value) || value <= 0) {
      setAmountError('Enter an amount greater than zero.')
      amountInput.current?.focus()
      return null
    }

    return value
  }

  function addAmount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = readAmount()
    if (value === null) return

    setAmounts((previous) => [...previous, value])
    setAmount('')
    setAmountError('')
    amountInput.current?.focus()
  }

  function saveRow() {
    if (!expenseDate) return

    let rowAmounts = amounts
    if (amount !== '' || amountInput.current?.validity.badInput) {
      const value = readAmount()
      if (value === null) return
      rowAmounts = [...amounts, value]
    }
    if (rowAmounts.length === 0) return
    if (!Number.isFinite(sumExpenseAmounts(rowAmounts))) {
      setAmountError('The total is too large. Remove an amount before saving.')
      return
    }

    onSave({ date: expenseDate, amounts: rowAmounts })
    setExpenseDate('')
    setAmount('')
    setAmounts([])
    setAmountError('')
  }

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/45" />
      <Dialog.Content
        className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-card p-5 shadow-xl sm:p-6"
        onCloseAutoFocus={onRestoreFocus && ((event) => {
          event.preventDefault()
          onRestoreFocus()
        })}
      >
        <Dialog.Title className="pr-10 text-xl font-semibold tracking-tight">{row ? 'Edit Expense' : 'Add Expense'}</Dialog.Title>
        <Dialog.Description className="mt-1 text-sm text-muted-foreground">
          Choose the expense date and add its amounts.
        </Dialog.Description>
        <Dialog.Close asChild>
          <Button type="button" variant="ghost" aria-label="Close dialog" className="absolute top-3 right-3 size-11">
            <X aria-hidden="true" className="size-5" />
          </Button>
        </Dialog.Close>

        <div className="mt-5 grid gap-2">
          <label htmlFor="range-expense-date" className="text-sm font-medium">Expense date</label>
          <DatePicker id="range-expense-date" value={expenseDate} onChange={setExpenseDate} />
        </div>

        <form onSubmit={addAmount} className="mt-4 grid gap-2" noValidate>
          <label htmlFor="range-expense-amount" className="text-sm font-medium">Amount</label>
          <div className="flex items-center gap-2">
            <input
              ref={amountInput}
              id="range-expense-amount"
              type="number"
              inputMode="decimal"
              step="any"
              value={amount}
              onChange={(event) => { setAmount(event.target.value); setAmountError('') }}
              aria-invalid={Boolean(amountError)}
              aria-describedby={amountError ? 'range-expense-amount-error' : undefined}
              className="min-h-12 min-w-0 flex-1 rounded-lg border border-input bg-white px-3 py-2.5 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" aria-label="Add amount" className="h-12 px-4 text-base">Add</Button>
          </div>
          {amountError && (
            <p id="range-expense-amount-error" role="alert" className="text-sm text-destructive">{amountError}</p>
          )}
        </form>

        {amounts.length > 0 && (
          <ul aria-label="Added amounts" className="mt-3 divide-y rounded-lg border bg-[#f7f6f3]">
            {amounts.map((value, index) => (
              <li key={index} className="flex items-center justify-between gap-2 px-3 py-1">
                <span className="min-w-0 tabular-nums wrap-anywhere">{value}</span>
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Remove amount ${index + 1}`}
                  className="size-11"
                  onClick={() => {
                    setAmounts((previous) => previous.filter((_, position) => position !== index))
                    amountInput.current?.focus()
                  }}
                >
                  <X aria-hidden="true" className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Dialog.Close asChild>
            <Button type="button" variant="outline" className="h-12 text-base">Close</Button>
          </Dialog.Close>
          <Button
            type="button"
            disabled={!expenseDate || (amounts.length === 0 && amount === '')}
            className="h-12 text-base"
            onClick={saveRow}
          >
            {row ? 'Save Changes' : 'Add Row'}
          </Button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  )
}
