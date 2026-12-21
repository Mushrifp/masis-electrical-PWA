import { useEffect, useRef, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '@/components/ui/button'

export function PwaUpdateNotice() {
  const reloadRequested = useRef(false)
  const { needRefresh: [needRefresh] } = useRegisterSW({
    // Reload only in response to the user's Update now action.
    onNeedReload() {},
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return

    async function checkForUpdate() {
      if (document.visibilityState !== 'visible' || !navigator.onLine) return

      try {
        const registration = await navigator.serviceWorker.getRegistration()
        await registration?.update()
      } catch {
        // Network failures should never interrupt an offline bill.
      }
    }

    function handleControllerChange() {
      if (reloadRequested.current) window.location.reload()
    }

    document.addEventListener('visibilitychange', checkForUpdate)
    window.addEventListener('online', checkForUpdate)
    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)
    const interval = window.setInterval(checkForUpdate, 60_000)

    return () => {
      document.removeEventListener('visibilitychange', checkForUpdate)
      window.removeEventListener('online', checkForUpdate)
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
      window.clearInterval(interval)
    }
  }, [])

  async function applyUpdate() {
    setError('')
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      const waitingWorker = registration?.waiting

      if (!waitingWorker) {
        // Another open tab may already have activated the downloaded version.
        window.location.reload()
        return
      }

      reloadRequested.current = true
      waitingWorker.postMessage({ type: 'SKIP_WAITING' })
    } catch {
      reloadRequested.current = false
      setError('The update could not be applied. Please try again.')
    }
  }

  if (!needRefresh) return null

  return (
    <section className="grid gap-2 rounded-lg border border-[#b48b40] bg-[#f4efe3] p-4" aria-label="App update">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium" role="status">A new app version is available.</p>
        <Button type="button" className="h-11 gap-2 text-base" onClick={applyUpdate}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Update now
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  )
}
