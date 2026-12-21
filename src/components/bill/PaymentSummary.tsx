import { Wallet } from 'lucide-react'

import { formatPaymentAmount } from '@/lib/payment'

interface PaymentSummaryProps {
  subtotal: number | null
  remainingBalance: number | null
  received: string
  onReceivedChange: (value: string) => void
}

export function PaymentSummary({ subtotal, remainingBalance, received, onReceivedChange }: PaymentSummaryProps) {
  const invalid = subtotal === null || remainingBalance === null

  return (
    <section aria-labelledby="payment-heading" className="rounded-xl border bg-card p-4 shadow-xs sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f4efe3] text-[#8a6726]">
          <Wallet aria-hidden="true" className="size-5" />
        </span>
        <h2 id="payment-heading" className="text-xl font-semibold tracking-tight">Payment Summary</h2>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-8">
        <div className="grid content-start gap-2">
          <label htmlFor="received" className="text-sm font-medium">Received / Paid amount</label>
          <input
            id="received"
            name="received"
            type="number"
            inputMode="decimal"
            step="any"
            value={received}
            onChange={(event) => onReceivedChange(event.target.value)}
            placeholder="0.00"
            className="min-h-12 w-full rounded-lg border border-input bg-white px-3 py-2.5 text-base tabular-nums outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <dl aria-live="polite" className="grid min-w-0 gap-3 rounded-lg border bg-[#f7f6f3] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 text-sm">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="min-w-0 break-all text-right font-medium tabular-nums">{formatPaymentAmount(subtotal)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <dt className="text-muted-foreground">Remaining balance</dt>
            <dd className="min-w-0 break-all text-right font-medium tabular-nums">{formatPaymentAmount(remainingBalance)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 border-t pt-3">
            <dt className="font-semibold">Total amount</dt>
            <dd className="min-w-0 break-all text-right text-xl font-semibold tabular-nums">{formatPaymentAmount(subtotal)}</dd>
          </div>
        </dl>
      </div>
      {invalid && (
        <p role="alert" className="mt-3 text-sm font-medium text-destructive">
          Enter valid amounts within the supported number range to calculate the payment summary.
        </p>
      )}
    </section>
  )
}
