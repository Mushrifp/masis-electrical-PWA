import { useCallback, type Ref } from 'react'
import type { NotificationMessage } from '@/components/ui/notification'
import { COMPANY } from '@/constants/company'
import { formatDateRangeAmount, sumExpenseAmounts } from '@/lib/dateRangeBill'
import { formatExpenseDate } from '@/lib/expenseDate'
import type { DateRangeBillDraft } from '@/types/dateRangeBill'
import { BillImagePreview } from './BillImagePreview'

interface DateRangeBillPreviewProps {
  draft: DateRangeBillDraft
  onNotify: (message: string, kind: NotificationMessage['kind']) => void
}

export function DateRangeBillPreview({ draft, onNotify }: DateRangeBillPreviewProps) {
  const { range, rows } = draft
  const grandTotal = rows.reduce((total, row) => total + sumExpenseAmounts(row.amounts), 0)

  const renderBill = useCallback((ref: Ref<HTMLElement>) => (
    <article ref={ref} aria-label="MASIS ELECTRICAL date range bill" className="min-h-[806px] w-[892px] bg-white text-[#171717]">
      <header className="bg-[#202020] px-6 py-7 text-white">
        <h1 className="text-3xl font-medium tracking-tight">{COMPANY.name}</h1>
        {range && <p className="mt-1 text-xl tabular-nums">{formatExpenseDate(range.from)} – {formatExpenseDate(range.to)}</p>}
      </header>
      <div className="px-6 pt-5 pb-12">
        <table className="w-full table-fixed border-collapse text-left text-lg">
          <colgroup>
            <col className="w-[21%]" />
            <col className="w-[57%]" />
            <col className="w-[22%]" />
          </colgroup>
          <thead className="border-b-2 border-[#171717] uppercase">
            <tr>
              <th scope="col" className="pb-2 font-bold">Date</th>
              <th scope="col" className="pb-2 font-bold">Details</th>
              <th scope="col" className="pb-2 text-right font-bold">Amount</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="py-2.5 pr-4 align-top whitespace-nowrap">{formatExpenseDate(row.date)}</td>
                <td className="py-2.5 pr-4 align-top wrap-anywhere">{row.amounts.join(' + ')}</td>
                <td className="py-2.5 text-right align-top font-semibold wrap-anywhere">{formatDateRangeAmount(sumExpenseAmounts(row.amounts))}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-[#171717] text-xl font-bold">
            <tr>
              <th scope="row" colSpan={2} className="pt-4 uppercase">Grand Total</th>
              <td className="pt-4 text-right tabular-nums wrap-anywhere">{formatDateRangeAmount(grandTotal)}</td>
            </tr>
          </tfoot>
        </table>
        <p className="mt-4 text-lg font-bold">Thank You</p>
      </div>
    </article>
  ), [range, rows, grandTotal])

  function validate() {
    if (!range) return 'Select the From and To dates before generating this bill.'
    if (rows.length === 0) return 'Add at least one expense row before generating this bill.'
    if (!Number.isFinite(grandTotal)) return 'The grand total is too large. Check the expense amounts.'
    return null
  }

  return (
    <BillImagePreview
      title="Date Range Bill Preview"
      fileName="masis-electrical-date-range-bill.png"
      renderBill={renderBill}
      validate={validate}
      onNotify={onNotify}
    />
  )
}
