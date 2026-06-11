import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Layers, Undo2, Redo2, Check } from 'lucide-react'
import { useBoardStore } from '@/store'
import { useUndoRedo } from '@/hooks/useUndoRedo'
import { NOTE_COLORS, NOTE_COLOR_NAMES } from '@/types'

function DefaultColorPicker() {
  const defaultColor = useBoardStore((s) => s.defaultColor)
  const setDefaultColor = useBoardStore((s) => s.setDefaultColor)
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
        className="chrome-btn w-9 h-9"
        title="Note color"
        aria-label="Default note color"
        aria-expanded={open}
      >
        <span
          className="w-[18px] h-[18px] rounded-full"
          style={{
            background: defaultColor,
            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.5)',
          }}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 4 }}
            transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="popover absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 p-2 origin-bottom"
          >
            <div className="grid grid-cols-4 gap-1.5">
              {NOTE_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => {
                    setDefaultColor(color)
                    setOpen(false)
                  }}
                  className="w-7 h-7 rounded-full grid place-content-center transition-transform hover:scale-110 active:scale-95"
                  style={{
                    background: color,
                    boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.5)',
                  }}
                  title={NOTE_COLOR_NAMES[color] ?? color}
                  aria-label={`Set default color ${NOTE_COLOR_NAMES[color] ?? color}`}
                >
                  {color === defaultColor && (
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

export function Dock() {
  const createNote = useBoardStore((s) => s.createNote)
  const createStack = useBoardStore((s) => s.createStack)
  const { undo, redo, canUndo, canRedo } = useUndoRedo()

  return (
    <motion.nav
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      className="chrome fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 p-1.5"
      aria-label="Board actions"
    >
      <button
        onClick={() => createNote()}
        className="flex items-center gap-1.5 h-9 pl-3 pr-3.5 rounded-[10px] text-[13px] font-semibold text-white transition-all active:scale-95"
        style={{ background: 'var(--accent)' }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-hover)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
        title="New note (N)"
      >
        <Plus size={16} strokeWidth={2.4} />
        New note
      </button>

      <button
        onClick={() => createStack()}
        className="chrome-btn h-9 px-3 text-[13px] font-medium"
        title="New stack"
      >
        <Layers size={15} strokeWidth={1.8} className="opacity-70" />
        Stack
      </button>

      <div className="w-px h-5 mx-1" style={{ background: 'var(--color-border)' }} />

      <DefaultColorPicker />

      <div className="w-px h-5 mx-1" style={{ background: 'var(--color-border)' }} />

      <button
        onClick={() => undo()}
        disabled={!canUndo}
        className="chrome-btn w-9 h-9"
        title="Undo (⌘Z)"
        aria-label="Undo"
      >
        <Undo2 size={15} strokeWidth={1.8} />
      </button>
      <button
        onClick={() => redo()}
        disabled={!canRedo}
        className="chrome-btn w-9 h-9"
        title="Redo (⌘⇧Z)"
        aria-label="Redo"
      >
        <Redo2 size={15} strokeWidth={1.8} />
      </button>
    </motion.nav>
  )
}
