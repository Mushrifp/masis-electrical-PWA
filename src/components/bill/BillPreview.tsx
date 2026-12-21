import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { Download, FileText, Share2, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { calculatePaymentSummary } from '@/lib/payment'
import { createBillImage, downloadBillImage } from '@/lib/billImage'
import type { NotificationMessage } from '@/components/ui/notification'
import type { BillDraft } from '@/types/bill'
import { BillTemplate } from './BillTemplate'

function ScaledBill({ draft, billRef }: { draft: BillDraft; billRef: Ref<HTMLElement> }) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0, scale: 0 })

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const sheet = sheetRef.current
    if (!viewport || !sheet) return

    const observer = new ResizeObserver(() => {
      const scale = Math.min(1, viewport.clientWidth / sheet.offsetWidth)
      setSize({
        width: Math.ceil(sheet.offsetWidth * scale),
        height: Math.ceil(sheet.offsetHeight * scale),
        scale,
      })
    })
    observer.observe(viewport)
    observer.observe(sheet)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={viewportRef} className="w-full overflow-hidden">
      <div className="relative mx-auto overflow-hidden bg-white shadow-md" style={{ width: size.width, height: size.height }}>
        <div
          ref={sheetRef}
          className="absolute top-0 left-0 w-max origin-top-left"
          style={{ transform: `scale(${size.scale})` }}
        >
          <BillTemplate draft={draft} ref={billRef} />
        </div>
      </div>
    </div>
  )
}

interface BillPreviewProps {
  draft: BillDraft
  onNotify: (message: string, kind: NotificationMessage['kind']) => void
}

function BillPreviewContent({ draft, onNotify }: BillPreviewProps) {
  const billRef = useRef<HTMLElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [sharing, setSharing] = useState(false)

  useEffect(() => {
    let cancelled = false
    const frame = requestAnimationFrame(async () => {
      const element = billRef.current
      if (!element) return

      try {
        const image = await createBillImage(element)
        if (!cancelled) setFile(image)
      } catch {
        if (!cancelled) setFailed(true)
      }
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [draft, attempt])

  function handleDownload() {
    if (!file) return

    try {
      downloadBillImage(file)
      onNotify('Bill image prepared for download.', 'success')
    } catch {
      onNotify('The image could not be downloaded. Please try again.', 'error')
    }
  }

  async function handleShare() {
    if (!file) return
    setSharing(true)

    try {
      await navigator.share({ files: [file], title: 'MASIS ELECTRICAL Bill' })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        onNotify('The image could not be shared. You can download it instead.', 'error')
      }
    } finally {
      setSharing(false)
    }
  }

  const canShare = file !== null && typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto bg-[#edeae3] p-2 sm:p-5">
        <ScaledBill draft={draft} billRef={billRef} />
      </div>
      <div className="grid shrink-0 gap-2 border-t p-3 sm:px-6 sm:py-4">
        {failed && <p role="alert" className="text-sm font-medium text-destructive">The PNG could not be prepared. Please try again.</p>}
        <div className="flex flex-wrap justify-end gap-3">
          {canShare && (
            <Button type="button" variant="outline" className="h-12 flex-1 gap-2 text-base sm:flex-none" disabled={sharing} onClick={handleShare}>
              <Share2 className="size-5" aria-hidden="true" />
              Share
            </Button>
          )}
          {failed ? (
            <Button type="button" className="h-12 flex-1 gap-2 text-base sm:flex-none" onClick={() => {
              setFailed(false)
              setAttempt((previous) => previous + 1)
            }}>
              Retry PNG
            </Button>
          ) : (
            <Button type="button" className="h-12 flex-1 gap-2 bg-[#b48b40] px-6 text-base font-semibold text-[#242321] hover:bg-[#a67c31] sm:flex-none" disabled={!file} onClick={handleDownload}>
              <Download className="size-5" aria-hidden="true" />
              {file ? 'Download PNG' : 'Preparing PNG…'}
            </Button>
          )}
        </div>
      </div>
    </>
  )
}

export function BillPreview({ draft, onNotify }: BillPreviewProps) {
  const [open, setOpen] = useState(false)

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      const { customer, rows, received } = draft
      const empty = rows.length === 0 && received.trim() === '' &&
        Object.values(customer).every((value) => value.trim() === '')

      if (empty) {
        onNotify('Enter customer details or expenses before generating a bill.', 'error')
        return
      }

      const { subtotal, remainingBalance } = calculatePaymentSummary(rows, received)
      if (subtotal === null || remainingBalance === null) {
        onNotify('Check the payment amounts before generating a bill.', 'error')
        return
      }
    }

    setOpen(nextOpen)
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>
        <Button
          type="button"
          className="h-14 w-full gap-2 bg-[#b48b40] px-8 text-base font-semibold text-[#242321] hover:bg-[#a67c31] sm:w-auto"
        >
          <FileText className="size-5" aria-hidden="true" />
          Generate Bill
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/55" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[92dvh] w-[calc(100%-1rem)] max-w-[960px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border bg-card shadow-xl sm:w-[calc(100%-2rem)]">
          <div className="flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
            <Dialog.Title className="text-xl font-semibold">Bill Preview</Dialog.Title>
            <Dialog.Description className="sr-only">Review the bill before saving it.</Dialog.Description>
            <Dialog.Close asChild>
              <Button type="button" variant="ghost" className="size-11" aria-label="Close bill preview">
                <X className="size-5" aria-hidden="true" />
              </Button>
            </Dialog.Close>
          </div>
          <BillPreviewContent draft={draft} onNotify={onNotify} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
