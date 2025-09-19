// Debug/logging helpers used across the app.
// Enable verbose logs by running `localStorage.debugPerf = '1'` in the console (works in dev & prod).

// Only allow verbose performance logs in development when BOTH an env gate
// and a localStorage flag are enabled. Default is OFF to avoid noisy logs.
const envGate = import.meta.env.VITE_DEBUG_PERF === '1'
const perfEnabled = import.meta.env.DEV && envGate && localStorage.getItem('debugPerf') === '1'
// Align general debug logs with the same gates
const dbgEnabled = import.meta.env.DEV && envGate && localStorage.getItem('debugPerf') === '1'

export function debugPerf(...args: unknown[]) {
	if (perfEnabled) console.log('%c[PERF]', 'color:#56b6c2;', ...args)
}

export function debug(...args: unknown[]) {
	if (dbgEnabled) console.log('%c[DEBUG]', 'color:#9cdcfe;', ...args)
}

export function getPerfNumber(key: string, fallback: number): number {
	const raw = localStorage.getItem(key)
	const num = raw != null ? parseFloat(raw) : NaN
	return Number.isFinite(num) ? num : fallback
}

const defaultThreshold = 10 // ms -> 100 FPS
export function isSlowFrame(deltaMs: number): boolean {
	const threshold = getPerfNumber('debugPerfThreshold', defaultThreshold)
	return deltaMs > threshold
}

export function startPerfTimer(minMs = 5) {
	const start = performance.now()
	return (label: string) => {
		const dt = performance.now() - start
		if (dt >= minMs) debugPerf(label, `${dt.toFixed(1)} ms`)
	}
}

// In development, mute console.debug by default to avoid frame-time spikes from logging.
// Opt back in by running: localStorage.debugLogs = '1'; location.reload()
try {
  const debugLogsEnabled = import.meta.env.DEV && localStorage.getItem('debugLogs') === '1'
  if (import.meta.env.DEV && !debugLogsEnabled) {
    console.debug = () => {}
  }
} catch {
  // ignore
}
