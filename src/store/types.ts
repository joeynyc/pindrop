import type { Note, Stack } from '@/types'

export type BoardData = {
  version: number
  maxZ: number
  maxStackZ: number
  notes: Note[]
  groups: Stack[]
}
