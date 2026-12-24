import { useState, type FormEvent } from 'react'
import { Dialog } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import type { BillDateRange } from '@/types/dateRangeBill'

interface BillDateRangeDialogProps {
  range: BillDateRange | null
  onSave: (range: BillDateRange) => void
}

export function BillDateRangeDialog({ range, onSave }: BillDateRangeDialogProps) {
  const [from, setFrom] = useState(range?.from ?? '')
  const [to, setTo] = useState(range?.to ?? '')
  const invalidRange = Boolean(from && to && from > to)

  function saveDates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (from && to && !invalidRange) onSave({ from, to })
  }

  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/45" />
      <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-card p-5 shadow-xl sm:p-6">
        <Dialog.Title className="text-xl font-semibold tracking-tight">Bill Dates</Dialog.Title>
        <Dialog.Description className="mt-1 text-sm text-muted-foreground">
          Select the start and end dates for the whole bill.
        </Dialog.Description>
        <form onSubmit={saveDates} className="mt-5 grid gap-4">
          <div className="grid gap-2">
            <label htmlFor="bill-range-from" className="text-sm font-medium">From date</label>
            <DatePicker id="bill-range-from" value={from} onChange={setFrom} />
          </div>
          <div className="grid gap-2">
            <label htmlFor="bill-range-to" className="text-sm font-medium">To date</label>
            <DatePicker id="bill-range-to" value={to} onChange={setTo} />
          </div>
          {invalidRange && (
            <p role="alert" className="text-sm text-destructive">The To date must be on or after the From date.</p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Dialog.Close asChild>
              <Button type="button" variant="outline" className="h-12 text-base">Cancel</Button>
            </Dialog.Close>
            <Button type="submit" disabled={!from || !to || invalidRange} className="h-12 text-base">Save Dates</Button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  )
}
