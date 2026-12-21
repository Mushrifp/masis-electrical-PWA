import { UserRound } from 'lucide-react'

import type { Customer } from '@/types/bill'

const inputClassName = 'min-h-12 w-full rounded-lg border border-input bg-white px-3 py-2.5 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring'

interface CustomerDetailsProps {
  customer: Customer
  onChange: (field: keyof Customer, value: string) => void
}

export function CustomerDetails({ customer, onChange }: CustomerDetailsProps) {
  return (
    <section aria-labelledby="customer-heading" className="rounded-xl border bg-card p-4 shadow-xs sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f4efe3] text-[#8a6726]">
          <UserRound aria-hidden="true" className="size-5" />
        </span>
        <h2 id="customer-heading" className="text-xl font-semibold tracking-tight">
          Customer Details
        </h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor="customer-name" className="text-sm font-medium">Name</label>
          <input id="customer-name" name="name" autoComplete="name" placeholder="Enter customer name" className={inputClassName} value={customer.name} onChange={(event) => onChange('name', event.target.value)} />
        </div>
        <div className="grid gap-2">
          <label htmlFor="customer-mobile" className="text-sm font-medium">Mobile number</label>
          <input id="customer-mobile" name="mobile" type="tel" autoComplete="tel" placeholder="Enter mobile number" className={inputClassName} value={customer.mobile} onChange={(event) => onChange('mobile', event.target.value)} />
        </div>
        <div className="grid gap-2 sm:col-span-2">
          <label htmlFor="customer-address" className="text-sm font-medium">Address</label>
          <textarea id="customer-address" name="address" autoComplete="street-address" rows={2} placeholder="Enter customer address" className={inputClassName + ' resize-y'} value={customer.address} onChange={(event) => onChange('address', event.target.value)} />
        </div>
      </div>
    </section>
  )
}
