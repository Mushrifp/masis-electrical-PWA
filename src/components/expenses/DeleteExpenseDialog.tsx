import { AlertDialog } from 'radix-ui'
import { Button } from '@/components/ui/button'

interface DeleteExpenseDialogProps {
  serialNumber: number
  onConfirm: () => void
  onClose: () => void
  onRestoreFocus: () => void
}

export function DeleteExpenseDialog({
  serialNumber,
  onConfirm,
  onClose,
  onRestoreFocus,
}: DeleteExpenseDialogProps) {
  return (
    <AlertDialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-40 bg-black/45" />
        <AlertDialog.Content
          className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-card p-5 shadow-xl sm:p-6"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            onRestoreFocus()
          }}
        >
          <AlertDialog.Title className="text-xl font-semibold">Delete expense?</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-base text-muted-foreground">
            Expense row {serialNumber} will be removed from this bill.
          </AlertDialog.Description>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="outline" className="h-12 text-base">Cancel</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button type="button" className="h-12 bg-red-700 text-base text-white hover:bg-red-800" onClick={onConfirm}>
                Delete Row
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
