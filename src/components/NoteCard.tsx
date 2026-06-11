import { motion } from 'framer-motion'
import { Pin, PinOff, Lock, LockOpen, X } from 'lucide-react'
import type { Note } from '@/types'
import { useBoardStore, useTemporalStore } from '@/store'
import { useDragNote } from '@/hooks/useDragNote'
import { useResizeNote } from '@/hooks/useResizeNote'
import { RichEditor } from './RichEditor'
import { ColorPalette } from './ColorPalette'
import { IconPicker } from './IconPicker'
import { toast } from 'sonner'

type NoteCardProps = {
  note: Note
}

const INK = 'rgba(49, 42, 34, 0.55)'

export function NoteCard({ note }: NoteCardProps) {
  const selected = useBoardStore((s) => s.selectedNoteId === note.id)
  const selectNote = useBoardStore((s) => s.selectNote)
  const updateNote = useBoardStore((s) => s.updateNote)
  const deleteNote = useBoardStore((s) => s.deleteNote)

  const { startDrag } = useDragNote()
  const { startResize } = useResizeNote()

  const handleHeaderPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return
    if (note.pinned) return
    e.preventDefault()
    startDrag(note.id, e.clientX, e.clientY)
  }

  const handleResizePointerDown = (e: React.PointerEvent) => {
    if (note.locked) return
    e.preventDefault()
    e.stopPropagation()
    startResize(note.id, e.clientX, e.clientY)
  }

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    selectNote(note.id)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    deleteNote(note.id)
    toast('Note deleted', {
      action: { label: 'Undo', onClick: () => useTemporalStore.getState().undo() },
    })
  }

  const noteBtn =
    'w-6.5 h-6.5 flex items-center justify-center rounded-md transition-colors hover:bg-black/8 active:bg-black/12'

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
      transition={{ type: 'spring', stiffness: 480, damping: 32 }}
      data-note-id={note.id}
      data-selected={selected}
      className="note-card note-paper group absolute flex flex-col"
      style={{
        left: note.x,
        top: note.y,
        width: note.w,
        height: note.h,
        zIndex: note.z,
        backgroundColor: note.color,
        boxShadow: selected
          ? `0 0 0 2px var(--accent), var(--shadow-note-hover)`
          : 'var(--shadow-note)',
      }}
      onClick={handleClick}
    >
      <div
        className="note__drag-handle flex items-center gap-0.5 pl-1.5 pr-1.5 pt-1.5 pb-0.5 shrink-0"
        style={{ cursor: note.pinned ? 'default' : 'grab', touchAction: 'none' }}
        onPointerDown={handleHeaderPointerDown}
      >
        <IconPicker note={note} onPick={(icon) => updateNote(note.id, { icon })} />

        {note.pinned && (
          <Pin size={11} className="shrink-0" style={{ color: INK }} aria-label="Pinned" />
        )}
        {note.locked && (
          <Lock size={11} className="shrink-0" style={{ color: INK }} aria-label="Locked" />
        )}

        <div className="flex-1" />

        <div className="note-actions flex items-center gap-0.5">
          <button
            onClick={() => {
              updateNote(note.id, { pinned: !note.pinned })
            }}
            className={noteBtn}
            style={{ color: INK }}
            title={note.pinned ? 'Unpin note' : 'Pin note (prevents moving)'}
          >
            {note.pinned ? <PinOff size={13} strokeWidth={2} /> : <Pin size={13} strokeWidth={2} />}
          </button>

          <button
            onClick={() => {
              updateNote(note.id, { locked: !note.locked })
            }}
            className={noteBtn}
            style={{ color: INK }}
            title={note.locked ? 'Unlock note' : 'Lock note (prevents editing)'}
          >
            {note.locked ? (
              <LockOpen size={13} strokeWidth={2} />
            ) : (
              <Lock size={13} strokeWidth={2} />
            )}
          </button>

          <ColorPalette
            activeColor={note.color}
            onSelect={(color) => updateNote(note.id, { color })}
          />

          <button
            onClick={handleDelete}
            className={`${noteBtn} hover:!bg-[var(--color-danger)]/12`}
            style={{ color: INK }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = INK)}
            title="Delete note"
          >
            <X size={14} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {!note.locked ? (
        <RichEditor
          key={note.id}
          note={note}
          onUpdate={(html) => updateNote(note.id, { content: html })}
          onFocus={() => selectNote(note.id)}
        />
      ) : (
        <div className="flex-1 px-3.5 pb-3 pt-1 overflow-y-auto">
          <div
            className="ProseMirror opacity-75"
            dangerouslySetInnerHTML={{
              __html: note.content || '<p><em style="opacity:.5">This note is locked</em></p>',
            }}
          />
        </div>
      )}

      {!note.locked && (
        <div
          data-role="resize-handle"
          className="note-resize absolute -bottom-px -right-px w-5 h-5 cursor-se-resize"
          style={{ touchAction: 'none' }}
          onPointerDown={handleResizePointerDown}
        >
          <svg viewBox="0 0 20 20" className="w-full h-full" style={{ color: INK }}>
            <path
              d="M15 9.5V12a3 3 0 0 1-3 3H9.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>
      )}
    </motion.div>
  )
}
