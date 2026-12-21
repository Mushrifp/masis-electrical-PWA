import { AlertDialog } from 'radix-ui'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ResetBillDialog({ onConfirm }: { onConfirm: () => void }) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-11 gap-2 border-white/30 bg-transparent px-4 text-base text-white hover:bg-white/10 hover:text-white"
        >
          <RotateCcw aria-hidden="true" />
          Reset
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-40 bg-black/45" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-card p-5 shadow-xl sm:p-6">
          <AlertDialog.Title className="text-xl font-semibold">Reset bill?</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-base text-muted-foreground">
            All customer details, expense rows and payment information will be cleared from this device.
          </AlertDialog.Description>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="outline" className="h-12 text-base">Cancel</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button type="button" className="h-12 bg-red-700 text-base text-white hover:bg-red-800" onClick={onConfirm}>
                Reset Bill
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
