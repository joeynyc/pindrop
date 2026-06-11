import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Sun,
  Moon,
  Coffee,
  Circle,
  MoreHorizontal,
  Download,
  Grid3x3,
  Check,
} from 'lucide-react'
import { useBoardStore } from '@/store'
import type { Theme } from '@/types'
import { toast } from 'sonner'

const THEMES: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Paper', icon: Sun },
  { value: 'sepia', label: 'Parchment', icon: Coffee },
  { value: 'dark', label: 'Ink', icon: Moon },
  { value: 'minimal', label: 'Mist', icon: Circle },
]

function usePopover() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return { open, setOpen, ref }
}

const popMotion = {
  initial: { opacity: 0, scale: 0.96, y: -4 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.96, y: -4 },
  transition: { duration: 0.14, ease: [0.16, 1, 0.3, 1] as const },
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="6.5" fill="var(--accent)" />
      <circle cx="12" cy="10.2" r="3.1" fill="#fff" />
      <path d="M12 13.4v4.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

function ThemeSwitcher() {
  const theme = useBoardStore((s) => s.theme)
  const setTheme = useBoardStore((s) => s.setTheme)
  const { open, setOpen, ref } = usePopover()
  const ActiveIcon = THEMES.find((t) => t.value === theme)?.icon ?? Sun

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="chrome-btn w-9 h-9"
        title="Change theme"
        aria-label="Change theme"
        aria-expanded={open}
      >
        <ActiveIcon size={16} strokeWidth={1.8} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            {...popMotion}
            className="popover absolute top-full right-0 mt-2 p-1.5 w-44 origin-top-right"
          >
            {THEMES.map((t) => {
              const Icon = t.icon
              const active = t.value === theme
              return (
                <button
                  key={t.value}
                  onClick={() => {
                    setTheme(t.value)
                    setOpen(false)
                  }}
                  data-theme-option={t.value}
                  className="chrome-btn w-full px-2.5 py-2 text-[13px] font-medium !justify-start"
                >
                  <Icon size={15} strokeWidth={1.8} className="opacity-70" />
                  <span className="flex-1 text-left">{t.label}</span>
                  {active && <Check size={14} strokeWidth={2.2} style={{ color: 'var(--accent)' }} />}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function OverflowMenu() {
  const grid = useBoardStore((s) => s.grid)
  const setGrid = useBoardStore((s) => s.setGrid)
  const exportBoard = useBoardStore((s) => s.exportBoard)
  const { open, setOpen, ref } = usePopover()

  const handleExport = () => {
    const json = exportBoard()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const d = new Date()
    const pad = (v: number) => String(v).padStart(2, '0')
    a.href = url
    a.download = `pindrop-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setOpen(false)
    toast.success('Board exported')
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="chrome-btn w-9 h-9"
        title="More options"
        aria-label="More options"
        aria-expanded={open}
      >
        <MoreHorizontal size={16} strokeWidth={1.8} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            {...popMotion}
            className="popover absolute top-full right-0 mt-2 p-1.5 w-48 origin-top-right"
          >
            <button
              onClick={() => setGrid(!grid)}
              className="chrome-btn w-full px-2.5 py-2 text-[13px] font-medium !justify-start"
            >
              <Grid3x3 size={15} strokeWidth={1.8} className="opacity-70" />
              <span className="flex-1 text-left">Dot grid</span>
              {grid && <Check size={14} strokeWidth={2.2} style={{ color: 'var(--accent)' }} />}
            </button>
            <button
              onClick={handleExport}
              className="chrome-btn w-full px-2.5 py-2 text-[13px] font-medium !justify-start"
            >
              <Download size={15} strokeWidth={1.8} className="opacity-70" />
              <span className="flex-1 text-left">Export board</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function TopBar() {
  const noteCount = useBoardStore((s) => s.notes.length)

  const openSearch = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))
  }

  return (
    <header className="fixed top-4 left-4 right-4 z-50 flex items-start justify-between pointer-events-none">
      <div className="chrome pointer-events-auto flex items-center gap-2.5 pl-3 pr-4 h-11 select-none">
        <Logo />
        <span
          className="text-[19px] leading-none -translate-y-px"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          PinDrop
        </span>
        <span
          className="text-[11px] font-medium tabular-nums px-1.5 py-0.5 rounded-full"
          style={{ background: 'var(--color-kbd-bg)', color: 'var(--color-text-muted)' }}
        >
          {noteCount}
        </span>
      </div>

      <div className="chrome pointer-events-auto flex items-center gap-1 px-1.5 h-11">
        <button
          onClick={openSearch}
          className="chrome-btn h-8 pl-2.5 pr-2 text-[13px] font-medium"
          title="Search (⌘K)"
          style={{ color: 'var(--color-text-muted)' }}
        >
          <Search size={15} strokeWidth={1.8} />
          <span>Search</span>
          <kbd className="ml-1">⌘K</kbd>
        </button>
        <div className="w-px h-5 mx-0.5" style={{ background: 'var(--color-border)' }} />
        <ThemeSwitcher />
        <OverflowMenu />
      </div>
    </header>
  )
}
