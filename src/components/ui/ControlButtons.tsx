import { memo } from 'react'

interface ControlButtonsProps {
  showDebug: boolean
  showLeva: boolean
  onToggleDebug: () => void
  onToggleLeva: () => void
}

const ControlButtonsComponent = memo(function ControlButtons({
  showDebug,
  showLeva,
  onToggleDebug,
  onToggleLeva
}: ControlButtonsProps) {
  return (
    <>
      <button
        type="button"
        onClick={onToggleDebug}
        className="pointer-events-auto fixed top-16 left-16 z-[9999] rounded-md bg-black/70 px-3 py-2 text-white text-sm hover:bg-black/80"
      >
        {showDebug ? 'Hide Debug' : 'Show Debug'}
      </button>
      <button
        type="button"
        onClick={onToggleLeva}
        className="pointer-events-auto fixed top-16 left-[10.5rem] z-[9999] rounded-md bg-black/70 px-3 py-2 text-white text-sm hover:bg-black/80"
      >
        {showLeva ? 'Hide Controls' : 'Show Controls'}
      </button>
    </>
  )
})

ControlButtonsComponent.displayName = 'ControlButtons'

export { ControlButtonsComponent as ControlButtons }
