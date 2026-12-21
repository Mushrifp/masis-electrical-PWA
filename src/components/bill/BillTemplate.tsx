import logo from '@/assets/masis-logo.png'
import type { Ref } from 'react'
import { COMPANY } from '@/constants/company'
import { calculatePaymentSummary, formatPaymentAmount } from '@/lib/payment'
import { formatExpenseDate } from '@/lib/expenseDate'
import type { BillDraft } from '@/types/bill'
import './BillTemplate.css'

function billNumber(value: number | null) {
  if (value === null) return ''
  const formatted = formatPaymentAmount(value)
  return formatted.endsWith('.00') ? formatted.slice(0, -3) : formatted
}

export function BillTemplate({ draft, ref }: { draft: BillDraft; ref?: Ref<HTMLElement> }) {
  const { customer, rows, received } = draft
  const { subtotal, remainingBalance } = calculatePaymentSummary(rows, received)

  return (
    <article ref={ref} className="bill-template" aria-label="MASIS ELECTRICAL bill">
      <header className="bill-header">
        <img src={logo} alt="MASIS ELECTRICAL logo" className="bill-logo" width={166} height={168} />
        <div className="bill-company">
          <h1>{COMPANY.name}</h1>
          <p className="bill-company-address">{COMPANY.address}</p>
          <p className="bill-company-phones">{COMPANY.phones.join(' | ')}</p>
        </div>
      </header>

      <div className="bill-body">
        <div className="bill-customer">
          <div className="bill-customer-field">
            <span className="bill-customer-label">Name:</span>
            <span className="bill-customer-value">{customer.name}</span>
          </div>
          <div className="bill-customer-field">
            <span className="bill-customer-label">Mob:</span>
            <span className="bill-customer-value">{customer.mobile}</span>
          </div>
          <div className="bill-customer-field bill-customer-address">
            <span className="bill-customer-label">Address:</span>
            <span className="bill-customer-value">{customer.address}</span>
          </div>
        </div>

        <table className="bill-table">
          <colgroup>
            <col style={{ width: '13.2%' }} />
            <col style={{ width: '26.7%' }} />
            <col style={{ width: '12%' }} />
            <col style={{ width: '13.9%' }} />
            <col style={{ width: '17.9%' }} />
            <col style={{ width: '16.3%' }} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Sl No.</th>
              <th scope="col">Date</th>
              <th scope="col" className="bill-gold-cell">Qty</th>
              <th scope="col" className="bill-gold-cell">Rate</th>
              <th scope="col" className="bill-gold-cell">Amount</th>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id}>
                <td>{index + 1}</td>
                <td>{formatExpenseDate(row.particulars)}</td>
                <td>{row.quantity ?? ''}</td>
                <td>{row.rate ?? ''}</td>
                <td>{row.amount ?? ''}</td>
                <td>{row.total ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="bill-payment">
          <div>
            <dt>Subtotal:</dt>
            <dd>{billNumber(subtotal)}</dd>
          </div>
          <div>
            <dt>Received / Paid:</dt>
            <dd>{billNumber(Number(received))}</dd>
          </div>
          <div>
            <dt>Balance:</dt>
            <dd>{billNumber(remainingBalance)}</dd>
          </div>
          <div className="bill-payment-total">
            <dt>Total Amount:</dt>
            <dd>{billNumber(subtotal)}</dd>
          </div>
        </dl>
      </div>

      <footer className="bill-footer">
        {COMPANY.services.map((line) => <p key={line}>{line}</p>)}
      </footer>
    </article>
  )
}
