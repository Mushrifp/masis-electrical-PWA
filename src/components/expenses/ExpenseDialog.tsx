import { useState, type FormEvent } from 'react'
import { Dialog } from 'radix-ui'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import { toDateInputValue } from '@/lib/expenseDate'
import type { ExpenseDetails, ExpenseRow } from '@/types/expense'

interface ExpenseDialogProps {
  row: ExpenseRow | null
  onSave: (details: ExpenseDetails) => void
  onClose: () => void
  onRestoreFocus: () => void
}

const inputClassName = 'w-full min-h-12 rounded-lg border border-input bg-white px-3 py-2.5 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring'

const numericFields = [
  { name: 'quantity', label: 'Quantity' },
  { name: 'rate', label: 'Rate' },
  { name: 'amount', label: 'Amount' },
  { name: 'total', label: 'Total' },
] as const

function getNumber(data: FormData, name: string): number | null {
  const value = data.get(name)
  return typeof value === 'string' && value !== '' ? Number(value) : null
}

export function ExpenseDialog({ row, onSave, onClose, onRestoreFocus }: ExpenseDialogProps) {
  const [error, setError] = useState('')
  const initialDate = toDateInputValue(row?.particulars ?? '')
  const [date, setDate] = useState(initialDate)
  const previousDescription = initialDate ? '' : (row?.particulars ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const particulars = date || previousDescription

    const details: ExpenseDetails = {
      particulars,
      quantity: getNumber(data, 'quantity'),
      rate: getNumber(data, 'rate'),
      amount: getNumber(data, 'amount'),
      total: getNumber(data, 'total'),
    }

    const numbers = [details.quantity, details.rate, details.amount, details.total]

    if (numbers.some((value) => value !== null && !Number.isFinite(value))) {
      setError('Enter valid numbers in the expense fields.')
      return
    }

    if (!particulars && numbers.every((value) => value === null)) {
      setError('Select a date or enter an expense value before saving.')
      return
    }

    onSave(details)
  }

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/45" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-card p-5 shadow-xl sm:p-6"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            onRestoreFocus()
          }}
        >
          <Dialog.Title className="pr-10 text-xl font-semibold tracking-tight">
            {row ? 'Edit Expense' : 'Add Expense'}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Select the work date and enter any applicable expense values.
          </Dialog.Description>
          <Dialog.Close asChild>
            <Button type="button" variant="ghost" aria-label="Close dialog" className="absolute top-3 right-3 size-11">
              <X aria-hidden="true" className="size-5" />
            </Button>
          </Dialog.Close>

          <form onSubmit={handleSubmit} className="mt-5 grid gap-4" onChange={() => setError('')}>
            <div className="grid gap-2">
              <label htmlFor="expense-date" className="text-sm font-medium">Date</label>
              <DatePicker
                id="expense-date"
                value={date}
                onChange={(value) => {
                  setDate(value)
                  setError('')
                }}
              />
              {previousDescription && (
                <p className="text-sm text-muted-foreground wrap-anywhere">
                  Previous entry: {previousDescription}. Select a date to replace it.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {numericFields.map(({ name, label }) => (
                <div className="grid gap-2" key={name}>
                  <label htmlFor={'expense-' + name} className="text-sm font-medium">{label}</label>
                  <input
                    id={'expense-' + name}
                    name={name}
                    type="number"
                    inputMode="decimal"
                    step="any"
                    defaultValue={row?.[name] ?? ''}
                    placeholder="Optional"
                    className={inputClassName}
                  />
                </div>
              ))}
            </div>
            {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}

            <div className="mt-2 grid grid-cols-2 gap-3">
              <Dialog.Close asChild>
                <Button type="button" variant="outline" className="h-12 text-base">Cancel</Button>
              </Dialog.Close>
              <Button type="submit" className="h-12 text-base">
                {row ? 'Save Changes' : 'Add Row'}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
