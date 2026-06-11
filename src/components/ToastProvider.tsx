import { Toaster as Sonner } from 'sonner'
import { useBoardStore } from '@/store'

export function ToastProvider() {
  const theme = useBoardStore((s) => s.theme)
  const isDark = theme === 'dark'

  return (
    <Sonner
      theme={isDark ? 'dark' : 'light'}
      position="bottom-right"
      duration={2200}
      gap={8}
      offset={{ bottom: 76, right: 20 }}
      toastOptions={{
        style: {
          background: 'var(--color-surface-solid)',
          color: 'var(--color-text-primary)',
          border: 'none',
          boxShadow: 'var(--shadow-pop)',
          borderRadius: '12px',
          fontSize: '13px',
          fontFamily: 'var(--font-sans)',
          padding: '12px 16px',
        },
      }}
    />
  )
}
