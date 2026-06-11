import { useEffect } from 'react'
import { TopBar } from '@/components/TopBar'
import { Dock } from '@/components/Dock'
import { Board } from '@/components/Board'
import { SearchPalette } from '@/components/SearchPalette'
import { ToastProvider } from '@/components/ToastProvider'
import { useKeyboard } from '@/hooks/useKeyboard'
import { useBoardStore } from '@/store'

export default function App() {
  useKeyboard()
  const theme = useBoardStore((s) => s.theme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return (
    <>
      <Board />
      <TopBar />
      <Dock />
      <SearchPalette />
      <ToastProvider />
    </>
  )
}
