import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Note, NoteIcon } from '@/types'
import { NOTE_ICONS } from '@/types'

type IconPickerProps = {
  note: Note
  onPick: (icon: NoteIcon) => void
}

export function IconPicker({ note, onPick }: IconPickerProps) {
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
        className="w-7 h-7 flex items-center justify-center text-[15px] rounded-md transition-colors hover:bg-black/8 active:bg-black/12"
        title="Change icon"
        aria-label="Change note icon"
        aria-expanded={open}
      >
        {note.icon}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -3 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -3 }}
            transition={{ duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
            className="popover absolute top-full left-0 mt-1.5 z-30 p-1.5 origin-top-left"
          >
            <div className="grid grid-cols-4 gap-0.5">
              {NOTE_ICONS.map((icon) => (
                <button
                  key={icon}
                  onClick={() => {
                    onPick(icon)
                    setOpen(false)
                  }}
                  className="w-8 h-8 flex items-center justify-center text-base rounded-lg transition-all hover:scale-110"
                  style={{
                    background: icon === note.icon ? 'var(--accent-soft)' : 'transparent',
                  }}
                  aria-label={`Icon ${icon}`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
