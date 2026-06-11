import { Maximize2 } from 'lucide-react'
import { motion } from 'framer-motion'

export function ZoomControls({
  scale,
  onReset,
  onFit,
}: {
  scale: number
  onReset: () => void
  onFit: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
      className="chrome fixed bottom-5 right-5 z-40 flex items-center gap-0.5 p-1.5"
    >
      <button
        onClick={onReset}
        className="chrome-btn h-8 px-2 text-[12px] font-medium tabular-nums w-[52px]"
        title="Reset zoom to 100%"
        style={{ color: 'var(--color-text-muted)' }}
      >
        {Math.round(scale * 100)}%
      </button>
      <div className="w-px h-4" style={{ background: 'var(--color-border)' }} />
      <button
        onClick={onFit}
        className="chrome-btn w-8 h-8"
        title="Fit all notes"
        aria-label="Fit all notes in view"
        style={{ color: 'var(--color-text-muted)' }}
      >
        <Maximize2 size={14} strokeWidth={1.8} />
      </button>
    </motion.div>
  )
}
