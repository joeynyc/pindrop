import { useRef, useState, useCallback, useEffect } from 'react'
import { useBoardStore } from '@/store'

export type CanvasTransform = {
  x: number
  y: number
  scale: number
}

export function useCanvasTransform() {
  const [transform, setTransform] = useState<CanvasTransform>({
    x: 0,
    y: 0,
    scale: 1,
  })

  const containerRef = useRef<HTMLDivElement>(null)
  const isPanning = useRef(false)
  const panStart = useRef({ x: 0, y: 0 })
  const spacePressed = useRef(false)

  const setScale = useCallback((newScale: number, centerX: number, centerY: number) => {
    setTransform((prev) => {
      const clamped = Math.min(4, Math.max(0.25, newScale))
      const ratio = clamped / prev.scale
      return {
        x: centerX - (centerX - prev.x) * ratio,
        y: centerY - (centerY - prev.y) * ratio,
        scale: clamped,
      }
    })
  }, [])

  const resetView = useCallback(() => {
    setTransform({ x: 0, y: 0, scale: 1 })
  }, [])

  const fitToContent = useCallback(() => {
    const notes = useBoardStore.getState().notes
    const stacks = useBoardStore.getState().groups
    if (notes.length === 0 && stacks.length === 0) {
      resetView()
      return
    }

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity

    for (const n of notes) {
      minX = Math.min(minX, n.x)
      minY = Math.min(minY, n.y)
      maxX = Math.max(maxX, n.x + n.w)
      maxY = Math.max(maxY, n.y + n.h)
    }
    for (const s of stacks) {
      minX = Math.min(minX, s.x)
      minY = Math.min(minY, s.y)
      maxX = Math.max(maxX, s.x + s.w)
      maxY = Math.max(maxY, s.y + s.h)
    }

    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    const padding = 80

    const contentW = maxX - minX + padding * 2
    const contentH = maxY - minY + padding * 2
    const scaleX = rect.width / contentW
    const scaleY = rect.height / contentH
    const scale = Math.min(1.5, Math.min(scaleX, scaleY))

    setTransform({
      x: (rect.width - contentW * scale) / 2 - (minX - padding) * scale,
      y: (rect.height - contentH * scale) / 2 - (minY - padding) * scale,
      scale,
    })
  }, [resetView])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = container.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top

      if (e.ctrlKey || e.metaKey) {
        const factor = Math.exp(-e.deltaY * 0.005)
        setScale(transform.scale * factor, cx, cy)
      } else {
        setTransform((prev) => ({
          ...prev,
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY,
        }))
      }
    }

    const handleSpaceDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isPanning.current) {
        const tag = (e.target as HTMLElement).tagName
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !(e.target as HTMLElement).isContentEditable) {
          e.preventDefault()
          spacePressed.current = true
        }
      }
    }

    const handleSpaceUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        spacePressed.current = false
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 1 || spacePressed.current) {
        e.preventDefault()
        isPanning.current = true
        panStart.current = { x: e.clientX - transform.x, y: e.clientY - transform.y }
        container.style.cursor = 'grabbing'
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isPanning.current) return
      setTransform((prev) => ({
        ...prev,
        x: e.clientX - panStart.current.x,
        y: e.clientY - panStart.current.y,
      }))
    }

    const handleMouseUp = () => {
      if (isPanning.current) {
        isPanning.current = false
        container.style.cursor = ''
      }
    }

    container.addEventListener('wheel', handleWheel, { passive: false })
    document.addEventListener('keydown', handleSpaceDown)
    document.addEventListener('keyup', handleSpaceUp)
    container.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)

    return () => {
      container.removeEventListener('wheel', handleWheel)
      document.removeEventListener('keydown', handleSpaceDown)
      document.removeEventListener('keyup', handleSpaceUp)
      container.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
    }
  }, [setScale, transform.scale, transform.x, transform.y])

  const screenToWorld = useCallback(
    (sx: number, sy: number) => ({
      x: (sx - transform.x) / transform.scale,
      y: (sy - transform.y) / transform.scale,
    }),
    [transform]
  )

  const worldToScreen = useCallback(
    (wx: number, wy: number) => ({
      x: wx * transform.scale + transform.x,
      y: wy * transform.scale + transform.y,
    }),
    [transform]
  )

  return {
    transform,
    containerRef,
    resetView,
    fitToContent,
    screenToWorld,
    worldToScreen,
    setScale,
  }
}
