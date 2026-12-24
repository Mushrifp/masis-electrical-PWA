import { useState } from 'react'
import { Toast } from 'radix-ui'
import logo from '@/assets/masis-logo.png'
import { BillPreview } from '@/components/bill/BillPreview'
import { PwaUpdateNotice } from '@/components/PwaUpdateNotice'
import { CustomerDetails } from '@/components/bill/CustomerDetails'
import { DateRangeExpenses } from '@/components/bill/DateRangeExpenses'
import { PaymentSummary } from '@/components/bill/PaymentSummary'
import { ResetBillDialog } from '@/components/bill/ResetBillDialog'
import { ExpenseTable } from '@/components/expenses/ExpenseTable'
import { Notification, type NotificationMessage } from '@/components/ui/notification'
import { useBillDraft } from '@/hooks/useBillDraft'
import { calculatePaymentSummary } from '@/lib/payment'
import type { Customer } from '@/types/bill'
import type { ExpenseDetails } from '@/types/expense'

function App() {
  const { draft, storageError, updateDraft, resetDraft } = useBillDraft()
  const { customer, rows, received } = draft
  const { subtotal, remainingBalance } = calculatePaymentSummary(rows, received)
  const [notification, setNotification] = useState<NotificationMessage | null>(null)

  function notify(message: string, kind: NotificationMessage['kind']) {
    setNotification((previous) => ({
      id: (previous?.id ?? 0) + 1,
      message,
      kind,
    }))
  }

  function notifySave(message: string, saved: boolean) {
    notify(saved ? message : 'Changes could not be saved on this device.', saved ? 'success' : 'error')
  }

  function updateCustomer(field: keyof Customer, value: string) {
    updateDraft((previous) => ({
      ...previous,
      customer: { ...previous.customer, [field]: value },
    }))
  }

  function addRow(details: ExpenseDetails) {
    const id = crypto.getRandomValues(new Uint32Array(4)).join('-')
    const saved = updateDraft((previous) => ({
      ...previous,
      rows: [...previous.rows, { ...details, id }],
    }))
    notifySave('Expense added.', saved)
  }

  function editRow(id: string, details: ExpenseDetails) {
    const saved = updateDraft((previous) => ({
      ...previous,
      rows: previous.rows.map((row) => row.id === id ? { ...details, id } : row),
    }))
    notifySave('Expense updated.', saved)
  }

  function deleteRow(id: string) {
    const saved = updateDraft((previous) => ({
      ...previous,
      rows: previous.rows.filter((row) => row.id !== id),
    }))
    notifySave('Expense deleted.', saved)
  }

  function resetBill() {
    notifySave('Bill reset.', resetDraft())
  }

  return (
    <Toast.Provider duration={3500} swipeDirection="right">
      <div className="min-h-svh">
        <header className="border-b-4 border-[#b48b40] bg-[#242321] text-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-5 sm:gap-4 sm:px-8 sm:py-6">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
              <img src={logo} alt="" width={80} height={80} className="size-14 shrink-0 rounded-full object-contain sm:size-20" />
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-[0.1em] text-[#e4be72] sm:text-sm">
                  Bill Generator
                </p>
                <h1 className="mt-1 text-lg leading-tight font-semibold tracking-tight sm:text-3xl">
                  MASIS ELECTRICAL
                </h1>
                <p className="mt-0.5 text-xs font-semibold tracking-[0.1em] text-[#e4be72] sm:text-sm">
                  cherumukku
                </p>
              </div>
            </div>
            <ResetBillDialog onConfirm={resetBill} />
          </div>
        </header>

        <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-8 sm:py-8">
          <PwaUpdateNotice />
          {storageError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-destructive">
              {storageError}
            </p>
          )}
          <CustomerDetails customer={customer} onChange={updateCustomer} />
          <ExpenseTable rows={rows} onAdd={addRow} onEdit={editRow} onDelete={deleteRow} />
          <PaymentSummary
            subtotal={subtotal}
            remainingBalance={remainingBalance}
            received={received}
            onReceivedChange={(value) => updateDraft((previous) => ({ ...previous, received: value }))}
          />
          <div className="flex justify-end pb-4">
            <BillPreview draft={draft} onNotify={notify} />
          </div>
          <DateRangeExpenses onNotify={notify} />
        </main>
      </div>
      <Notification notification={notification} />
    </Toast.Provider>
  )
}

export default App
