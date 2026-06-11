import { useEffect } from 'react'
import { useBoardStore } from '@/store'

export function useKeyboard() {
  const createNote = useBoardStore((s) => s.createNote)
  const deleteNote = useBoardStore((s) => s.deleteNote)
  const duplicateNote = useBoardStore((s) => s.duplicateNote)
  const selectNote = useBoardStore((s) => s.selectNote)
  const updateNote = useBoardStore((s) => s.updateNote)
  const selectedNoteId = useBoardStore((s) => s.selectedNoteId)
  const notes = useBoardStore((s) => s.notes)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isEditable =
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName))

      if (e.key === 'Escape') {
        selectNote(null)
        return
      }

      if (isEditable) return

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        createNote()
        return
      }

      if (!selectedNoteId) return

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        deleteNote(selectedNoteId)
        return
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault()
        duplicateNote(selectedNoteId)
        return
      }

      const step = e.shiftKey ? 10 : 1
      const note = notes.find((n) => n.id === selectedNoteId)
      if (!note) return

      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        updateNote(selectedNoteId, { x: note.x - step })
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        updateNote(selectedNoteId, { x: note.x + step })
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        updateNote(selectedNoteId, { y: note.y - step })
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        updateNote(selectedNoteId, { y: note.y + step })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    createNote,
    deleteNote,
    duplicateNote,
    selectNote,
    updateNote,
    selectedNoteId,
    notes,
  ])
}
