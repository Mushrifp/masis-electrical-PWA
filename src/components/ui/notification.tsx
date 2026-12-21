import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { Toast } from 'radix-ui'
import { Button } from './button'

export interface NotificationMessage {
  id: number
  message: string
  kind: 'success' | 'error'
}

export function Notification({ notification }: { notification: NotificationMessage | null }) {
  return (
    <>
      {notification && (
        <Toast.Root key={notification.id} className="flex items-center gap-3 rounded-lg border bg-card p-4 shadow-lg">
          {notification.kind === 'error' ? (
            <CircleAlert className="size-5 shrink-0 text-destructive" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="size-5 shrink-0 text-green-700" aria-hidden="true" />
          )}
          <Toast.Title className="flex-1 text-sm font-medium">{notification.message}</Toast.Title>
          <Toast.Close asChild>
            <Button type="button" variant="ghost" className="size-10" aria-label="Dismiss notification">
              <X className="size-4" aria-hidden="true" />
            </Button>
          </Toast.Close>
        </Toast.Root>
      )}
      <Toast.Viewport className="fixed right-4 bottom-4 z-[60] w-[calc(100%-2rem)] max-w-sm list-none outline-none" />
    </>
  )
}
