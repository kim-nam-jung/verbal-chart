import { useRef, useCallback } from 'react'

export function useAdaptiveDebounce() {
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const getDelay = (text: string) => {
    const words = text.trim().split(/\s+/).length
    if (text.endsWith('...') || text.length < 10) return 2000
    if (text.includes('어요?') || text.includes('나요?')) return 1800
    if (words < 5) return 1500
    return 900
  }

  const debounce = useCallback((fn: () => void, text: string) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(fn, getDelay(text))
  }, [])

  const cancel = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  return { debounce, cancel }
}
