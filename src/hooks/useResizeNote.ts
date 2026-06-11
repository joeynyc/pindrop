import { useRef, useEffect, useCallback } from 'react'
import { useBoardStore } from '@/store'
import { NOTE_DEFAULTS } from '@/types'

type ResizeState = {
  noteId: string
  startX: number
  startY: number
  origW: number
  origH: number
}

export function useResizeNote() {
  const updateNote = useBoardStore((s) => s.updateNote)
  const selectNote = useBoardStore((s) => s.selectNote)
  const resizeState = useRef<ResizeState | null>(null)
  const rafId = useRef<number | null>(null)
  const scaleRef = useRef(1)

  const startResize = useCallback((noteId: string, startX: number, startY: number) => {
    const note = useBoardStore.getState().notes.find((n) => n.id === noteId)
    if (!note || note.locked) return

    const canvasEl = document.querySelector('[data-canvas-inner]')
    if (canvasEl) {
      const match = (canvasEl as HTMLElement).style.transform.match(/scale\(([\d.]+)\)/)
      if (match) scaleRef.current = parseFloat(match[1])
    }

    resizeState.current = {
      noteId,
      startX,
      startY,
      origW: note.w,
      origH: note.h,
    }

    selectNote(noteId)
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'se-resize'
  }, [selectNote])

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!resizeState.current) return

      if (rafId.current) cancelAnimationFrame(rafId.current)

      rafId.current = requestAnimationFrame(() => {
        if (!resizeState.current) return
        const dx = (e.clientX - resizeState.current.startX) / scaleRef.current
        const dy = (e.clientY - resizeState.current.startY) / scaleRef.current
        const noteId = resizeState.current.noteId
        const el = document.querySelector(`[data-note-id="${noteId}"]`)

        if (el) {
          const newW = Math.max(NOTE_DEFAULTS.minWidth, resizeState.current.origW + dx)
          const newH = Math.max(NOTE_DEFAULTS.minHeight, resizeState.current.origH + dy)
          ;(el as HTMLElement).style.width = `${newW}px`
          ;(el as HTMLElement).style.height = `${newH}px`
        }
      })
    }

    const handleUp = (e: PointerEvent) => {
      if (!resizeState.current) return

      if (rafId.current) {
        cancelAnimationFrame(rafId.current)
        rafId.current = null
      }

      const dx = (e.clientX - resizeState.current.startX) / scaleRef.current
      const dy = (e.clientY - resizeState.current.startY) / scaleRef.current
      const noteId = resizeState.current.noteId

      updateNote(noteId, {
        w: Math.max(NOTE_DEFAULTS.minWidth, resizeState.current.origW + dx),
        h: Math.max(NOTE_DEFAULTS.minHeight, resizeState.current.origH + dy),
      })

      resizeState.current = null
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

  return { startResize }
}
