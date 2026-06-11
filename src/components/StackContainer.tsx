import { motion } from 'framer-motion'
import { Layers, X } from 'lucide-react'
import { useBoardStore, useTemporalStore } from '@/store'
import type { Stack as StackType, Note } from '@/types'
import { useDragStack } from '@/hooks/useDragStack'
import { NoteCard } from './NoteCard'
import { toast } from 'sonner'

type StackContainerProps = {
  stack: StackType
  notes: Note[]
  isDroppable?: boolean
}

export function StackContainer({ stack, notes, isDroppable }: StackContainerProps) {
  const deleteStack = useBoardStore((s) => s.deleteStack)
  const updateStack = useBoardStore((s) => s.updateStack)
  const { startDrag } = useDragStack()

  const handleHeaderPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button, [contenteditable]')) return
    startDrag(stack.id, e.clientX, e.clientY)
  }

  const handleTitleBlur = (e: React.FocusEvent<HTMLSpanElement>) => {
    updateStack(stack.id, { title: e.target.textContent?.trim() || 'New Stack' })
  }

  const handleTitleKeyDown = (e: React.KeyboardEvent<HTMLSpanElement>) => {
    e.stopPropagation()
    if (e.key === 'Enter') {
      e.preventDefault()
      e.currentTarget.blur()
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    deleteStack(stack.id)
    toast(
      notes.length > 0
        ? `Stack deleted with ${notes.length} note${notes.length === 1 ? '' : 's'}`
        : 'Stack deleted',
      { action: { label: 'Undo', onClick: () => useTemporalStore.getState().undo() } }
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.12 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      data-stack-id={stack.id}
      className="group/stack absolute flex flex-col rounded-2xl"
      style={{
        left: stack.x,
        top: stack.y,
        width: stack.w,
        height: stack.h,
        zIndex: stack.z,
        background: isDroppable ? 'var(--accent-soft)' : 'var(--color-stack-bg)',
        boxShadow: isDroppable
          ? '0 0 0 2px var(--accent)'
          : 'inset 0 0 0 1.5px var(--color-border)',
        transition: 'box-shadow 0.15s ease, background 0.15s ease',
      }}
    >
      <div
        className="flex items-center gap-1.5 pl-3 pr-2 pt-2 pb-1 cursor-grab active:cursor-grabbing shrink-0"
        style={{ touchAction: 'none' }}
        onPointerDown={handleHeaderPointerDown}
      >
        <Layers
          size={13}
          strokeWidth={2}
          className="shrink-0 opacity-50"
          style={{ color: 'var(--color-text-muted)' }}
        />
        <span
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-label="Stack title"
          onKeyDown={handleTitleKeyDown}
          onBlur={handleTitleBlur}
          className="text-[12px] font-semibold uppercase tracking-[0.07em] outline-none rounded px-1 py-0.5 transition-colors focus:bg-[var(--color-hover)]"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {stack.title}
        </span>
        <span
          className="text-[10.5px] font-semibold tabular-nums px-1.5 py-px rounded-full"
          style={{ background: 'var(--color-kbd-bg)', color: 'var(--color-text-muted)' }}
        >
          {notes.length}
        </span>
        <div className="flex-1" />
        <button
          onClick={handleDelete}
          className="chrome-btn w-6.5 h-6.5 opacity-0 group-hover/stack:opacity-100"
          style={{ color: 'var(--color-text-muted)' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-muted)')}
          aria-label={`Delete stack ${stack.title}`}
          title="Delete stack"
        >
          <X size={13} strokeWidth={2.2} />
        </button>
      </div>
      <div className="flex-1 relative overflow-hidden p-2" data-stack-body={stack.id}>
        {notes.length === 0 && (
          <div
            className="absolute inset-2 grid place-content-center rounded-xl text-[12px] pointer-events-none"
            style={{
              border: '1.5px dashed var(--color-border)',
              color: 'var(--color-text-muted)',
            }}
          >
            Drop notes here
          </div>
        )}
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} />
        ))}
      </div>
    </motion.div>
  )
}
