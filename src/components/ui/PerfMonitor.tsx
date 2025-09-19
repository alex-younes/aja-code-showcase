import { useEffect } from 'react'
import Stats from 'stats.js'

interface PerfMonitorProps {
  /**
   * Whether the overlay should be shown. Keep this false in production to avoid
   * any runtime overhead. You can toggle it by setting
   *   localStorage.showPerf = '1'
   * before re-loading the page or by wiring it to a UI button.
   */
  show?: boolean
}

/**
 * Lightweight FPS / frame-time overlay (≈2 KB when gzipped).
 *
 * It is completely detached from React renders – once mounted it just updates
 * itself inside `requestAnimationFrame`. This avoids adding extra work on the
 * React thread.
 */
export default function PerfMonitor({ show = false }: PerfMonitorProps) {
  useEffect(() => {
    if (!show) return

    const stats = new Stats()
    stats.showPanel(0) // 0: FPS, 1: ms, 2: mb, 3+: custom
    stats.dom.style.cssText = `position:fixed;top:0;left:0;z-index:9999;opacity:0.85;pointer-events:none;`
    document.body.appendChild(stats.dom)

    let raf = 0
    const loop = () => {
      stats.begin()
      stats.end()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      document.body.removeChild(stats.dom)
    }
  }, [show])

  return null
}
