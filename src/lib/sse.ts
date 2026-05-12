import { useEffect } from 'react'

export interface FsChangeEvent {
  type: 'change' | 'add' | 'unlink'
  kind: 'tokens' | 'components' | 'templates'
  path: string
  name?: string
}

export function useFsEvents(handler: (e: FsChangeEvent) => void) {
  useEffect(() => {
    const es = new EventSource('/api/events')
    const onMessage = (ev: MessageEvent) => {
      try {
        const data = JSON.parse(ev.data) as FsChangeEvent
        handler(data)
      } catch {
        /* ignore */
      }
    }
    es.addEventListener('fs', onMessage as EventListener)
    return () => es.close()
  }, [handler])
}
