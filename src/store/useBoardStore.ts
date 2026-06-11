import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { temporal } from 'zundo'
import type { BoardData } from './types'
import type { Note, Stack, Theme } from '@/types'
import { NOTE_COLORS, NOTE_ICONS, NOTE_DEFAULTS, STACK_DEFAULTS } from '@/types'

const genNoteId = () => `n_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
const genStackId = () => `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`

export type AppStore = {
  notes: Note[]
  groups: Stack[]
  maxZ: number
  maxStackZ: number
  selectedNoteId: string | null
  defaultColor: string
  theme: Theme
  grid: boolean

  createNote: (opts?: Partial<Note>) => Note
  deleteNote: (id: string) => void
  updateNote: (id: string, changes: Partial<Note>) => void
  duplicateNote: (id: string) => void
  selectNote: (id: string | null) => void

  createStack: (opts?: Partial<Stack>) => Stack
  deleteStack: (id: string) => void
  updateStack: (id: string, changes: Partial<Stack>) => void

  setTheme: (theme: Theme) => void
  setGrid: (on: boolean) => void
  setDefaultColor: (color: string) => void

  exportBoard: () => string
  importReplace: (data: BoardData) => void
  importMerge: (data: BoardData) => void
}

export const useBoardStore = create<AppStore>()(
  temporal(
    persist(
      (set, get) => ({
        notes: [],
        groups: [],
        maxZ: 0,
        maxStackZ: 0,
        selectedNoteId: null,
        defaultColor: NOTE_COLORS[0],
        theme: (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') as Theme,
        grid: false,

        createNote: (opts = {}) => {
          const state = get()
          const note: Note = {
            id: genNoteId(),
            x: opts.x ?? window.innerWidth / 2 - NOTE_DEFAULTS.width / 2,
            y: opts.y ?? window.innerHeight / 2 - NOTE_DEFAULTS.height / 2,
            w: opts.w ?? NOTE_DEFAULTS.width,
            h: opts.h ?? NOTE_DEFAULTS.height,
            color: opts.color ?? state.defaultColor,
            icon: opts.icon ?? NOTE_ICONS[0],
            content: opts.content ?? '',
            groupId: opts.groupId ?? null,
            pinned: false,
            locked: false,
            z: state.maxZ + 1,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          }
          set((s) => ({
            notes: [...s.notes, note],
            maxZ: note.z,
            selectedNoteId: note.id,
          }))
          return note
        },

        deleteNote: (id) => {
          set((s) => ({
            notes: s.notes.filter((n) => n.id !== id),
            selectedNoteId: s.selectedNoteId === id ? null : s.selectedNoteId,
          }))
        },

        updateNote: (id, changes) => {
          set((s) => ({
            notes: s.notes.map((n) =>
              n.id === id ? { ...n, ...changes, updatedAt: Date.now() } : n
            ),
            maxZ: changes.z !== undefined && changes.z > s.maxZ ? changes.z : s.maxZ,
          }))
        },

        duplicateNote: (id) => {
          const note = get().notes.find((n) => n.id === id)
          if (!note) return
          get().createNote({
            x: note.x + 20,
            y: note.y + 20,
            w: note.w,
            h: note.h,
            color: note.color,
            icon: note.icon,
            content: note.content,
            groupId: note.groupId,
          })
        },

        selectNote: (id) => {
          // Selection (and its z-bump) is not an edit — keep it out of undo history.
          const temporal = useBoardStore.temporal.getState()
          temporal.pause()
          if (id) {
            const state = get()
            const maxZ = state.maxZ + 1
            set((s) => ({
              selectedNoteId: id,
              notes: s.notes.map((n) => (n.id === id ? { ...n, z: maxZ } : n)),
              maxZ,
            }))
          } else {
            set({ selectedNoteId: null })
          }
          temporal.resume()
        },

        createStack: (opts = {}) => {
          const state = get()
          const stack: Stack = {
            id: genStackId(),
            x: opts.x ?? window.innerWidth / 2 - STACK_DEFAULTS.width / 2,
            y: opts.y ?? window.innerHeight / 2 - STACK_DEFAULTS.height / 2,
            w: opts.w ?? STACK_DEFAULTS.width,
            h: opts.h ?? STACK_DEFAULTS.height,
            title: opts.title ?? 'New Stack',
            z: state.maxStackZ + 1,
          }
          set((s) => ({
            groups: [...s.groups, stack],
            maxStackZ: stack.z,
          }))
          return stack
        },

        deleteStack: (id) => {
          set((s) => ({
            groups: s.groups.filter((g) => g.id !== id),
            notes: s.notes.filter((n) => n.groupId !== id),
          }))
        },

        updateStack: (id, changes) => {
          set((s) => ({
            groups: s.groups.map((g) => (g.id === id ? { ...g, ...changes } : g)),
          }))
        },

        setTheme: (theme) => set({ theme }),
        setGrid: (grid) => set({ grid }),
        setDefaultColor: (color) => set({ defaultColor: color }),

        exportBoard: () => {
          const state = get()
          const data: BoardData = {
            version: 2,
            maxZ: state.maxZ,
            maxStackZ: state.maxStackZ,
            notes: state.notes,
            groups: state.groups,
          }
          return JSON.stringify(data, null, 2)
        },

        importReplace: (data) => {
          set({
            notes: data.notes || [],
            groups: data.groups || [],
            maxZ: data.maxZ || 0,
            maxStackZ: data.maxStackZ || 0,
            selectedNoteId: null,
          })
        },

        importMerge: (data) => {
          const idMap = new Map<string, string>()
          const state = get()
          let maxStackZ = state.maxStackZ
          let maxZ = state.maxZ

          const newGroups = (data.groups || []).map((g) => {
            const newId = genStackId()
            idMap.set(g.id, newId)
            maxStackZ++
            return { ...g, id: newId, z: maxStackZ }
          })

          const newNotes = (data.notes || []).map((n) => {
            const newId = genNoteId()
            const newGroupId = n.groupId ? idMap.get(n.groupId) || null : null
            maxZ++
            return {
              ...n,
              id: newId,
              groupId: newGroupId,
              z: maxZ,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            }
          })

          set((s) => ({
            notes: [...s.notes, ...newNotes],
            groups: [...s.groups, ...newGroups],
            maxZ,
            maxStackZ,
          }))
        },
      }),
      {
        name: 'pindrop-board-v2',
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({
          notes: state.notes,
          groups: state.groups,
          maxZ: state.maxZ,
          maxStackZ: state.maxStackZ,
          defaultColor: state.defaultColor,
          theme: state.theme,
          grid: state.grid,
        }),
        version: 2,
        migrate: (persistedState: unknown, version: number) => {
          if (version < 2) {
            const state = persistedState as Record<string, unknown>
            return {
              ...state,
              notes: (state.notes as Note[] | undefined)?.map((n) => ({
                ...n,
                pinned: n.pinned ?? false,
                locked: n.locked ?? false,
              })) || [],
            }
          }
          return persistedState as AppStore
        },
      }
    ),
    {
      limit: 50,
      partialize: (state) => ({
        notes: state.notes,
        groups: state.groups,
        maxZ: state.maxZ,
        maxStackZ: state.maxStackZ,
      }),
      // Skip history entries for sets that don't touch tracked state
      // (e.g. theme or default-color changes).
      equality: (pastState, currentState) =>
        pastState.notes === currentState.notes &&
        pastState.groups === currentState.groups,
      // Group rapid-fire updates (typing, drag position writes) into one
      // undo step per 600ms window instead of one per keystroke.
      handleSet: (handleSet) => {
        let lastCall = 0
        return (pastState) => {
          const now = Date.now()
          if (now - lastCall < 600) return
          lastCall = now
          handleSet(pastState)
        }
      },
    }
  )
)

export const useTemporalStore = useBoardStore.temporal
