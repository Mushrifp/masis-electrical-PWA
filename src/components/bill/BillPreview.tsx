import { useCallback, type Ref } from 'react'
import { calculatePaymentSummary } from '@/lib/payment'
import type { NotificationMessage } from '@/components/ui/notification'
import type { BillDraft } from '@/types/bill'
import { BillImagePreview } from './BillImagePreview'
import { BillTemplate } from './BillTemplate'

interface BillPreviewProps {
  draft: BillDraft
  onNotify: (message: string, kind: NotificationMessage['kind']) => void
}

export function BillPreview({ draft, onNotify }: BillPreviewProps) {
  const renderBill = useCallback((ref: Ref<HTMLElement>) => <BillTemplate draft={draft} ref={ref} />, [draft])

  function validate() {
    const { customer, rows, received } = draft
    const empty = rows.length === 0 && received.trim() === '' &&
      Object.values(customer).every((value) => value.trim() === '')

    if (empty) return 'Enter customer details or expenses before generating a bill.'

    const { subtotal, remainingBalance } = calculatePaymentSummary(rows, received)
    if (subtotal === null || remainingBalance === null) return 'Check the payment amounts before generating a bill.'

    return null
  }

  return <BillImagePreview renderBill={renderBill} validate={validate} onNotify={onNotify} />
}
