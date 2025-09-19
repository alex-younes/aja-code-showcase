import { useEffect } from 'react'
import { useVirtualScroll } from '../store/virtualScroll'

interface BridgeRefs {
  // Inputs for your existing system
  progressRef: React.MutableRefObject<number>
  targetYRef: React.MutableRefObject<number>
  xOffsetRef?: React.MutableRefObject<number>
  yMax: number
  yMin: number
}

// Bridges virtual scroll store values into your existing refs
// Optional opts.enabled allows gating updates without violating Hook rules
export function useVirtualScrollBridge(
  { progressRef, targetYRef, xOffsetRef, yMax, yMin }: BridgeRefs,
  opts?: { enabled?: boolean }
) {
  useEffect(() => {
    const isEnabled = opts?.enabled ?? true
    if (!isEnabled) return
    const store = useVirtualScroll
    const apply = () => {
      const st = store.getState()
      if (!st.enabled) return
      const p = st.progress
      progressRef.current = p
      // Map progress 0..1 -> world Y using provided yMax/yMin
      const mappedY = yMax + (yMin - yMax) * p
      targetYRef.current = mappedY
      if (xOffsetRef) {
        const maxLeft = -3
        xOffsetRef.current = 0 + (maxLeft - 0) * p
      }
    }
    apply()
    const unsubscribe = store.subscribe(apply)
    return () => unsubscribe()
  }, [progressRef, targetYRef, xOffsetRef, yMax, yMin, opts?.enabled])
}


