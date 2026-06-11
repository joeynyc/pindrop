import { useRef, useEffect, useCallback } from 'react'
import { useBoardStore } from '@/store'

type DragState = {
  stackId: string
  startX: number
  startY: number
  origX: number
  origY: number
}

export function useDragStack() {
  const updateStack = useBoardStore((s) => s.updateStack)
  const dragState = useRef<DragState | null>(null)
  const rafId = useRef<number | null>(null)
  const scaleRef = useRef(1)

  const startDrag = useCallback((stackId: string, startX: number, startY: number) => {
    const stack = useBoardStore.getState().groups.find((g) => g.id === stackId)
    if (!stack) return

    const canvasEl = document.querySelector('[data-canvas-inner]')
    if (canvasEl) {
      const match = (canvasEl as HTMLElement).style.transform.match(/scale\(([\d.]+)\)/)
      if (match) scaleRef.current = parseFloat(match[1])
    }

    dragState.current = {
      stackId,
      startX,
      startY,
      origX: stack.x,
      origY: stack.y,
    }

    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'grabbing'
  }, [])

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!dragState.current) return

      if (rafId.current) cancelAnimationFrame(rafId.current)

      rafId.current = requestAnimationFrame(() => {
        if (!dragState.current) return
        const dx = (e.clientX - dragState.current.startX) / scaleRef.current
        const dy = (e.clientY - dragState.current.startY) / scaleRef.current
        const stackId = dragState.current.stackId
        const el = document.querySelector(`[data-stack-id="${stackId}"]`)

        if (el) {
          ;(el as HTMLElement).style.left = `${dragState.current.origX + dx}px`
          ;(el as HTMLElement).style.top = `${dragState.current.origY + dy}px`
        }
      })
    }

    const handleUp = (e: PointerEvent) => {
      if (!dragState.current) return

      if (rafId.current) {
        cancelAnimationFrame(rafId.current)
        rafId.current = null
      }

      const dx = (e.clientX - dragState.current.startX) / scaleRef.current
      const dy = (e.clientY - dragState.current.startY) / scaleRef.current
      const stackId = dragState.current.stackId

      updateStack(stackId, {
        x: dragState.current.origX + dx,
        y: dragState.current.origY + dy,
      })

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
  }, [updateStack])

  return { startDrag }
}
