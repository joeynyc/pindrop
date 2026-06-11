import { useState, useEffect, useCallback } from 'react'
import { Command } from 'cmdk'
import { motion } from 'framer-motion'
import { Search, Plus, Layers, Palette } from 'lucide-react'
import { useBoardStore } from '@/store'
import type { Theme } from '@/types'
import { toast } from 'sonner'

const THEME_LABELS: Record<Theme, string> = {
  light: 'Paper',
  sepia: 'Parchment',
  dark: 'Ink',
  minimal: 'Mist',
}

export function SearchPalette() {
  const [open, setOpen] = useState(false)
  const notes = useBoardStore((s) => s.notes)
  const stacks = useBoardStore((s) => s.groups)
  const selectNote = useBoardStore((s) => s.selectNote)
  const deleteNote = useBoardStore((s) => s.deleteNote)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleSelect = useCallback(
    (action: string) => {
      setOpen(false)
      if (action.startsWith('note:')) {
        selectNote(action.slice(5))
      } else if (action.startsWith('delete:')) {
        deleteNote(action.slice(7))
        toast.success('Note deleted')
      }
    },
    [selectNote, deleteNote]
  )

  if (!open) return null

  const itemCls =
    'cmdk-item flex items-center gap-2.5 px-3 py-2.5 mx-1.5 rounded-[10px] cursor-pointer text-[13.5px]'

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-start justify-center pt-[18vh] bg-black/35 backdrop-blur-[6px]"
      onClick={() => setOpen(false)}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: -6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="popover w-[620px] max-w-[92vw] overflow-hidden !rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command className="w-full" label="Search notes and commands">
          <div
            className="flex items-center gap-3 px-4"
            style={{ borderBottom: '1px solid var(--color-border-subtle)' }}
          >
            <Search size={16} strokeWidth={2} style={{ color: 'var(--color-text-muted)' }} />
            <Command.Input
              autoFocus
              placeholder="Search notes, stacks, commands…"
              className="flex-1 py-3.5 text-[15px] outline-none bg-transparent"
              style={{ color: 'var(--color-text-primary)' }}
            />
            <kbd>esc</kbd>
          </div>

          <Command.List className="overflow-y-auto max-h-[46vh] py-1.5">
            <Command.Empty
              className="px-4 py-8 text-[13.5px] text-center"
              style={{ color: 'var(--color-text-muted)' }}
            >
              Nothing found.
            </Command.Empty>

            {notes.length > 0 && (
              <Command.Group heading="Notes">
                {notes.map((note) => {
                  const preview = note.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() || 'Empty note'
                  return (
                    <Command.Item
                      key={note.id}
                      value={`note-${note.id}-${preview}`}
                      onSelect={() => handleSelect(`note:${note.id}`)}
                      className={itemCls}
                    >
                      <span
                        className="w-7 h-7 shrink-0 grid place-content-center rounded-lg text-[13px]"
                        style={{ background: note.color }}
                      >
                        {note.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="truncate">{preview}</div>
                      </div>
                      <span
                        className="cmdk-item-hint text-[11px] opacity-0 transition-opacity"
                        style={{ color: 'var(--color-text-muted)' }}
                      >
                        {note.groupId ? 'in stack' : 'on board'}
                      </span>
                    </Command.Item>
                  )
                })}
              </Command.Group>
            )}

            {stacks.length > 0 && (
              <Command.Group heading="Stacks">
                {stacks.map((stack) => (
                  <Command.Item
                    key={stack.id}
                    value={`stack-${stack.id}-${stack.title}`}
                    onSelect={() => setOpen(false)}
                    className={itemCls}
                  >
                    <span
                      className="w-7 h-7 shrink-0 grid place-content-center rounded-lg"
                      style={{ background: 'var(--color-kbd-bg)' }}
                    >
                      <Layers size={14} strokeWidth={1.8} style={{ color: 'var(--color-text-muted)' }} />
                    </span>
                    <div className="flex-1 truncate">{stack.title}</div>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            <Command.Group heading="Actions">
              <Command.Item
                onSelect={() => {
                  setOpen(false)
                  useBoardStore.getState().createNote()
                }}
                className={itemCls}
              >
                <span
                  className="w-7 h-7 shrink-0 grid place-content-center rounded-lg"
                  style={{ background: 'var(--accent-soft)' }}
                >
                  <Plus size={14} strokeWidth={2.2} style={{ color: 'var(--accent)' }} />
                </span>
                New note
                <span className="flex-1" />
                <kbd>N</kbd>
              </Command.Item>
              <Command.Item
                onSelect={() => {
                  setOpen(false)
                  useBoardStore.getState().createStack()
                }}
                className={itemCls}
              >
                <span
                  className="w-7 h-7 shrink-0 grid place-content-center rounded-lg"
                  style={{ background: 'var(--color-kbd-bg)' }}
                >
                  <Layers size={14} strokeWidth={1.8} style={{ color: 'var(--color-text-muted)' }} />
                </span>
                New stack
              </Command.Item>
              {(Object.keys(THEME_LABELS) as Theme[]).map((t) => (
                <Command.Item
                  key={t}
                  value={`theme ${t} ${THEME_LABELS[t]}`}
                  onSelect={() => {
                    setOpen(false)
                    useBoardStore.getState().setTheme(t)
                  }}
                  className={itemCls}
                >
                  <span
                    className="w-7 h-7 shrink-0 grid place-content-center rounded-lg"
                    style={{ background: 'var(--color-kbd-bg)' }}
                  >
                    <Palette size={14} strokeWidth={1.8} style={{ color: 'var(--color-text-muted)' }} />
                  </span>
                  Theme: {THEME_LABELS[t]}
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>

          <div
            className="flex items-center gap-4 px-4 py-2.5 text-[11.5px]"
            style={{
              borderTop: '1px solid var(--color-border-subtle)',
              color: 'var(--color-text-muted)',
            }}
          >
            <span className="flex items-center gap-1.5">
              <kbd>↑↓</kbd> navigate
            </span>
            <span className="flex items-center gap-1.5">
              <kbd>↵</kbd> select
            </span>
          </div>
        </Command>
      </motion.div>
    </div>
  )
}
