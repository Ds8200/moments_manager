'use client'
import { useCallback, useSyncExternalStore } from 'react'

const isSupported = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'

export const useMediaQuery = (query: string): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!isSupported()) return () => undefined
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query],
  )

  return useSyncExternalStore(
    subscribe,
    () => isSupported() && window.matchMedia(query).matches,
    () => false,
  )
}
