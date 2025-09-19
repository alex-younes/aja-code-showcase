import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
//deleted 

interface LoadingScreenProps {
  onComplete: () => void
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [isComplete, setIsComplete] = useState(false)
  const [displayProgress, setDisplayProgress] = useState(0)
  const { active, progress } = useProgress()
  const startRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : Date.now())

  const MIN_DURATION_MS = 1800
  const POST_READY_HOLD_FRAMES = 2

  // Smoothly animate the displayed progress toward the real loader progress
  useEffect(() => {
    let raf = 0
    const normalized = Math.max(0, Math.min(100, progress || 0))
    // While loader is active, cap at 95% so we never hit 100 early
    const target = active ? Math.min(normalized, 95) : normalized
    const tick = () => {
      let done = false
      setDisplayProgress(prev => {
        const next = prev + (target - prev) * 0.12 // slower approach for longer visible climb
        if (Math.abs(next - target) < 0.1) {
          done = true
          return target
        }
        return next
      })
      if (!done) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [progress, active])

  // When all assets are loaded (drei loader inactive and 100%), fade out and then signal completion
  useEffect(() => {
    if (isComplete) return
    if (!active && progress >= 100) {
      let frameCount = 0
      const now = (typeof performance !== 'undefined' ? performance.now() : Date.now())
      const elapsed = now - (startRef.current as number)
      const waitRemaining = Math.max(0, MIN_DURATION_MS - elapsed)

      // Animate the last 5% to 100 after the minimum duration
      const timer = setTimeout(() => {
        let raf = 0
        const ramp = () => {
          setDisplayProgress(prev => {
            const next = prev + (100 - prev) * 0.2
            return next > 99.9 ? 100 : next
          })
          if (displayProgress < 99.9) {
            raf = requestAnimationFrame(ramp)
          } else {
            // Hold a couple frames to ensure first scene render and shader compile are done
            const hold = () => {
              frameCount += 1
              if (frameCount < POST_READY_HOLD_FRAMES) {
                requestAnimationFrame(hold)
              } else {
                setIsComplete(true)
                setTimeout(onComplete, 800)
              }
            }
            requestAnimationFrame(hold)
          }
        }
        raf = requestAnimationFrame(ramp)
        return () => cancelAnimationFrame(raf)
      }, waitRemaining)
      return () => clearTimeout(timer)
    }
  }, [active, progress, isComplete, onComplete, displayProgress])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-white"
      initial={{ opacity: 1 }}
      animate={{ opacity: isComplete ? 0 : 1 }}
      transition={{ duration: 0.8 }}
    >
      <div className="text-center">
        {/* Main AJA Text */}
        <motion.h1
          className="text-[8rem] md:text-[12rem] lg:text-[16rem] xl:text-[20rem] font-display font-black text-black leading-none"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          AJA
        </motion.h1>

        {/* Cool Split Line */}
        <div className="flex items-center justify-center gap-8 mt-4 mb-8">
          <motion.div
            className="h-0.5 bg-black"
            initial={{ width: 0 }}
            animate={{ width: "80px" }}
            transition={{ duration: 0.6, delay: 0.8 }}
          />
          <motion.div
            className="w-2 h-2 bg-black rounded-full"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.4, delay: 1.2 }}
          />
          <motion.div
            className="h-0.5 bg-black"
            initial={{ width: 0 }}
            animate={{ width: "80px" }}
            transition={{ duration: 0.6, delay: 0.8 }}
          />
        </div>

        {/* Loading Counter */}
        <motion.div
          className="text-2xl md:text-3xl font-mono font-light text-black"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
        >
          {Math.floor(Math.max(0, Math.min(100, displayProgress))).toString().padStart(2, '0')}
        </motion.div>
      </div>
    </motion.div>
  )
}