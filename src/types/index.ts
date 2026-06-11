export type Theme = 'light' | 'sepia' | 'dark' | 'minimal'

export type Note = {
  id: string
  x: number
  y: number
  w: number
  h: number
  color: string
  icon: string
  content: string
  groupId: string | null
  z: number
  pinned: boolean
  locked: boolean
  createdAt: number
  updatedAt: number
}

export type Stack = {
  id: string
  x: number
  y: number
  w: number
  h: number
  title: string
  z: number
}

export const NOTE_COLORS = [
  '#f6e9a8',
  '#f8ddb4',
  '#f5cbd1',
  '#dfd3f0',
  '#c8ddf3',
  '#cde4c3',
  '#c3e3da',
  '#e9e2d5',
] as const

export const NOTE_COLOR_NAMES: Record<string, string> = {
  '#f6e9a8': 'Butter',
  '#f8ddb4': 'Peach',
  '#f5cbd1': 'Blush',
  '#dfd3f0': 'Lilac',
  '#c8ddf3': 'Sky',
  '#cde4c3': 'Sage',
  '#c3e3da': 'Mint',
  '#e9e2d5': 'Stone',
}

export const NOTE_ICONS = ['📌', '💡', '⭐', '🔥', '💬', '🎯', '📝', '🔔'] as const

export const NOTE_DEFAULTS = {
  width: 200,
  height: 180,
  minWidth: 160,
  minHeight: 120,
} as const

export const STACK_DEFAULTS = {
  width: 340,
  height: 280,
} as const

export type NoteColor = (typeof NOTE_COLORS)[number]
export type NoteIcon = (typeof NOTE_ICONS)[number]
