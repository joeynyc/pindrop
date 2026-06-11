import { useRef, useEffect, useCallback } from 'react'
import { useBoardStore } from '@/store'
import type { Stack as StackType } from '@/types'

type DragState = {
  noteId: string
  startX: number
  startY: number
  origX: number
  origY: number
  origGroupId: string | null
}

function findStackAtPoint(x: number, y: number): StackType | null {
  const stacks = useBoardStore.getState().groups
  for (const stack of stacks) {
    const el = document.querySelector(`[data-stack-id="${stack.id}"]`)
    if (!el) continue
    const r = el.getBoundingClientRect()
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
      return stack
    }
  }
  return null
}

export function useDragNote() {
  const updateNote = useBoardStore((s) => s.updateNote)
  const selectNote = useBoardStore((s) => s.selectNote)
  const dragState = useRef<DragState | null>(null)
  const rafId = useRef<number | null>(null)
  const dropTargetId = useRef<string | null>(null)
  const scaleRef = useRef(1)

  const startDrag = useCallback((noteId: string, startX: number, startY: number) => {
    const note = useBoardStore.getState().notes.find((n) => n.id === noteId)
    if (!note || note.locked) return

    const canvasEl = document.querySelector('[data-canvas-inner]')
    if (canvasEl) {
      const match = (canvasEl as HTMLElement).style.transform.match(/scale\(([\d.]+)\)/)
      if (match) scaleRef.current = parseFloat(match[1])
    }

    dragState.current = {
      noteId,
      startX,
      startY,
      origX: note.x,
      origY: note.y,
      origGroupId: note.groupId,
    }

    selectNote(noteId)
    document.querySelector(`[data-note-id="${noteId}"]`)?.classList.add('is-dragging')
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'grabbing'
  }, [selectNote])

  useEffect(() => {
    const updateDropHighlight = (stackId: string | null) => {
      if (dropTargetId.current !== stackId) {
        if (dropTargetId.current) {
          const prev = document.querySelector(`[data-stack-id="${dropTargetId.current}"]`)
          if (prev) prev.classList.remove('is-drop-target')
        }
        dropTargetId.current = stackId
        if (stackId) {
          const next = document.querySelector(`[data-stack-id="${stackId}"]`)
          if (next) next.classList.add('is-drop-target')
        }
      }
    }

    const handleMove = (e: PointerEvent) => {
      if (!dragState.current) return

      if (rafId.current) cancelAnimationFrame(rafId.current)

      rafId.current = requestAnimationFrame(() => {
        if (!dragState.current) return
        const dx = (e.clientX - dragState.current.startX) / scaleRef.current
        const dy = (e.clientY - dragState.current.startY) / scaleRef.current
        const noteId = dragState.current.noteId
        const el = document.querySelector(`[data-note-id="${noteId}"]`)
        if (el) {
          ;(el as HTMLElement).style.left = `${dragState.current.origX + dx}px`
          ;(el as HTMLElement).style.top = `${dragState.current.origY + dy}px`
        }

        const target = findStackAtPoint(e.clientX, e.clientY)
        if (target && target.id !== dragState.current.origGroupId) {
          updateDropHighlight(target.id)
        } else {
          updateDropHighlight(null)
        }
      })
    }

    const handleUp = (e: PointerEvent) => {
      if (!dragState.current) return

      if (rafId.current) {
        cancelAnimationFrame(rafId.current)
        rafId.current = null
      }

      updateDropHighlight(null)

      const dx = (e.clientX - dragState.current.startX) / scaleRef.current
      const dy = (e.clientY - dragState.current.startY) / scaleRef.current
      const noteId = dragState.current.noteId
      const newX = dragState.current.origX + dx
      const newY = dragState.current.origY + dy

      const target = findStackAtPoint(e.clientX, e.clientY)

      if (target && target.id !== dragState.current.origGroupId) {
        const stackEl = document.querySelector(`[data-stack-id="${target.id}"]`)
        if (stackEl) {
          // Note coords inside a stack are relative to its body, in world units.
          // Center the note under the cursor and keep it within the body bounds.
          const bodyRect = (
            stackEl.querySelector(`[data-stack-body]`) ?? stackEl
          ).getBoundingClientRect()
          const scale = scaleRef.current
          const note = useBoardStore.getState().notes.find((n) => n.id === noteId)
          const w = note?.w ?? 200
          const h = note?.h ?? 180
          const bodyW = bodyRect.width / scale
          const bodyH = bodyRect.height / scale
          const relX = (e.clientX - bodyRect.left) / scale - w / 2
          const relY = (e.clientY - bodyRect.top) / scale - h / 2
          updateNote(noteId, {
            x: Math.round(Math.max(4, Math.min(relX, bodyW - w - 4))),
            y: Math.round(Math.max(4, Math.min(relY, bodyH - h - 4))),
            groupId: target.id,
          })
        }
      } else if (!target && dragState.current.origGroupId) {
        const parentStack = useBoardStore.getState().groups.find(
          (g) => g.id === dragState.current!.origGroupId
        )
        if (parentStack) {
          updateNote(noteId, {
            x: parentStack.x + newX,
            y: parentStack.y + newY,
            groupId: null,
          })
        } else {
          updateNote(noteId, { x: newX, y: newY })
        }
      } else {
        updateNote(noteId, { x: newX, y: newY })
      }

      document.querySelector(`[data-note-id="${noteId}"]`)?.classList.remove('is-dragging')
      dragState.current = null
      document.body.style.userSelect = ''
      document.body.style.cursor = ''
    }

    document.addEventListener('pointermove', handleMove)
    document.addEventListener('pointerup', handleUp)

    return () => {
      document.removeEventListener('pointermove', handleMove)
      document.removeEventListener('pointerup', handleUp)
      if (rafId.current) cancelAnimationFrame(rafId.current)
    }
  }, [updateNote])

  return { startDrag }
}
