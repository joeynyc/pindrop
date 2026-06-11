import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check } from 'lucide-react'
import type { NoteColor } from '@/types'
import { NOTE_COLORS, NOTE_COLOR_NAMES } from '@/types'

type ColorPaletteProps = {
  activeColor: string
  onSelect: (color: NoteColor) => void
}

export function ColorPalette({ activeColor, onSelect }: ColorPaletteProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="w-6.5 h-6.5 flex items-center justify-center rounded-md transition-colors hover:bg-black/8 active:bg-black/12"
        title="Note color"
        aria-label="Change note color"
        aria-expanded={open}
      >
        <span
          className="w-3.5 h-3.5 rounded-full"
          style={{
            background: activeColor,
            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.22)',
          }}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -3 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -3 }}
            transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
            className="popover absolute top-full right-0 mt-1.5 z-30 p-2 origin-top-right"
          >
            <div className="grid grid-cols-4 gap-1.5">
              {NOTE_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    onSelect(color)
                    setOpen(false)
                  }}
                  className="w-7 h-7 rounded-full grid place-content-center transition-transform hover:scale-110 active:scale-95"
                  style={{
                    background: color,
                    boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.5)',
                  }}
                  title={NOTE_COLOR_NAMES[color] ?? color}
                  aria-label={`Color ${NOTE_COLOR_NAMES[color] ?? color}`}
                >
                  {color === activeColor && (
                    <Check size={13} strokeWidth={3} className="text-black/55" />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
