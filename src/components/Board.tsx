import { useBoardStore } from '@/store'
import { useCanvasTransform } from '@/hooks/useCanvasTransform'
import { NoteCard } from './NoteCard'
import { StackContainer } from './StackContainer'
import { AnimatePresence } from 'framer-motion'
import { ZoomControls } from './ZoomControls'
import { EmptyState } from './EmptyState'

export function Board() {
  const grid = useBoardStore((s) => s.grid)
  const notes = useBoardStore((s) => s.notes)
  const stacks = useBoardStore((s) => s.groups)
  const selectNote = useBoardStore((s) => s.selectNote)

  const { transform, containerRef, resetView, fitToContent } = useCanvasTransform()

  const handleBoardClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.canvasInner) {
      selectNote(null)
    }
  }

  const floatingNotes = notes.filter((n) => !n.groupId)
  const stackedNotes = notes.filter((n) => n.groupId)
  const isEmpty = notes.length === 0 && stacks.length === 0
  const gridSize = 22 * transform.scale

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden select-none"
      style={{
        background: 'var(--color-board)',
        backgroundImage: grid
          ? `radial-gradient(var(--color-grid) ${transform.scale}px, transparent ${transform.scale}px)`
          : 'none',
        backgroundSize: `${gridSize}px ${gridSize}px`,
        backgroundPosition: `${transform.x}px ${transform.y}px`,
        cursor: 'default',
      }}
      onClick={handleBoardClick}
    >
      <div
        data-canvas-inner="true"
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transformOrigin: '0 0',
          width: '100%',
          height: '100%',
          position: 'relative',
          pointerEvents: 'none',
        }}
      >
        <div style={{ pointerEvents: 'auto', position: 'absolute', inset: 0 }}>
          <AnimatePresence>
            {stacks.map((stack) => (
              <StackContainer
                key={stack.id}
                stack={stack}
                notes={stackedNotes.filter((n) => n.groupId === stack.id)}
              />
            ))}
            {floatingNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>{isEmpty && <EmptyState />}</AnimatePresence>

      <ZoomControls scale={transform.scale} onReset={resetView} onFit={fitToContent} />
    </div>
  )
}
