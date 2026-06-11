import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useBoardStore } from '@/store'

export function EmptyState() {
  const createNote = useBoardStore((s) => s.createNote)

  return (
    <div className="absolute inset-0 grid place-content-center pointer-events-none select-none">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
        className="flex flex-col items-center text-center max-w-md px-6"
      >
        <h1
          className="text-[52px] leading-[1.05] m-0"
          style={{ fontFamily: 'var(--font-display)', fontWeight: 400 }}
        >
          Think out{' '}
          <em style={{ color: 'var(--accent)' }}>loud.</em>
        </h1>
        <p
          className="mt-4 mb-7 text-[14.5px] leading-relaxed"
          style={{ color: 'var(--color-text-muted)' }}
        >
          An infinite canvas for sticky notes. Drop an idea anywhere — then drag,
          stack, and shape it into something real.
        </p>
        <button
          onClick={() => createNote()}
          className="pointer-events-auto flex items-center gap-2 h-11 px-5 rounded-full text-[14px] font-semibold text-white transition-all active:scale-95 hover:-translate-y-0.5"
          style={{ background: 'var(--accent)', boxShadow: 'var(--shadow-pop)' }}
        >
          <Plus size={17} strokeWidth={2.4} />
          Drop your first note
        </button>
        <div
          className="mt-10 flex items-center gap-5 text-[12px]"
          style={{ color: 'var(--color-text-muted)' }}
        >
          <span className="flex items-center gap-1.5">
            <kbd>N</kbd> new note
          </span>
          <span className="flex items-center gap-1.5">
            <kbd>⌘K</kbd> search
          </span>
          <span className="flex items-center gap-1.5">
            <kbd>Space</kbd> pan
          </span>
        </div>
      </motion.div>
    </div>
  )
}
