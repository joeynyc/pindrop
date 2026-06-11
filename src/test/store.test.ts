import { describe, it, expect, beforeEach } from 'vitest'
import { useBoardStore } from '@/store'

describe('useBoardStore', () => {
  beforeEach(() => {
    useBoardStore.setState({
      notes: [],
      groups: [],
      maxZ: 0,
      maxStackZ: 0,
      selectedNoteId: null,
    })
  })

  it('creates a note', () => {
    useBoardStore.getState().createNote()
    const { notes } = useBoardStore.getState()
    expect(notes).toHaveLength(1)
    expect(notes[0].content).toBe('')
    expect(notes[0].color).toBeDefined()
  })

  it('updates a note', () => {
    useBoardStore.getState().createNote()
    const noteId = useBoardStore.getState().notes[0].id
    useBoardStore.getState().updateNote(noteId, { content: 'Hello' })
    expect(useBoardStore.getState().notes[0].content).toBe('Hello')
  })

  it('deletes a note', () => {
    useBoardStore.getState().createNote()
    const noteId = useBoardStore.getState().notes[0].id
    useBoardStore.getState().deleteNote(noteId)
    expect(useBoardStore.getState().notes).toHaveLength(0)
  })

  it('selects a note', () => {
    useBoardStore.getState().createNote()
    const noteId = useBoardStore.getState().notes[0].id
    useBoardStore.getState().selectNote(noteId)
    expect(useBoardStore.getState().selectedNoteId).toBe(noteId)
  })
})
