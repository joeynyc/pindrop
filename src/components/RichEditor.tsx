import { useEffect, useRef, useState } from 'react'
import { EditorContent, useEditor, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Placeholder from '@tiptap/extension-placeholder'
import type { Note } from '@/types'

type RichEditorProps = {
  note: Note
  onUpdate: (html: string) => void
  onFocus: () => void
}

function FloatingToolbar({ editor }: { editor: Editor }) {
  const [pos, setPos] = useState<{ top: number; left: number; visible: boolean }>({
    top: 0,
    left: 0,
    visible: false,
  })

  useEffect(() => {
    const update = () => {
      const { selection } = editor.state
      if (selection.empty) {
        setPos((p) => ({ ...p, visible: false }))
        return
      }
      const { from, to } = selection
      const start = editor.view.coordsAtPos(from)
      const end = editor.view.coordsAtPos(to)
      const el = editor.view.dom.closest('[data-note-id]')
      if (!el || !start || !end) return
      const rect = el.getBoundingClientRect()
      const toolbarW = 190
      setPos({
        top: Math.max(-46, start.top - rect.top - 44),
        left: Math.min(
          Math.max(4, (start.left + end.left) / 2 - rect.left - toolbarW / 2),
          Math.max(4, rect.width - toolbarW - 4)
        ),
        visible: true,
      })
    }

    update()
    editor.on('selectionUpdate', update)
    editor.on('blur', () => setPos((p) => ({ ...p, visible: false })))
    return () => {
      editor.off('selectionUpdate', update)
    }
  }, [editor])

  if (!pos.visible) return null

  return (
    <div
      className="absolute z-30 flex items-center gap-0.5 p-1 rounded-[10px] text-xs"
      style={{
        top: pos.top,
        left: pos.left,
        background: '#211e1a',
        color: '#f0ece5',
        boxShadow: '0 2px 4px rgba(0,0,0,0.2), 0 8px 24px -4px rgba(0,0,0,0.35)',
      }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <ToolbarBtn
        active={editor.isActive('bold')}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Bold (⌘B)"
      >
        <strong>B</strong>
      </ToolbarBtn>
      <ToolbarBtn
        active={editor.isActive('italic')}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title="Italic (⌘I)"
      >
        <em>I</em>
      </ToolbarBtn>
      <ToolbarBtn
        active={editor.isActive('strike')}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        title="Strike"
      >
        <span style={{ textDecoration: 'line-through' }}>S</span>
      </ToolbarBtn>
      <div className="w-px h-4 bg-white/15 mx-0.5" />
      <ToolbarBtn
        active={editor.isActive('highlight')}
        onClick={() => editor.chain().focus().toggleHighlight().run()}
        title="Highlight (⌘⇧H)"
      >
        <span style={{ background: 'rgba(255,213,0,0.85)', color: '#211e1a', padding: '0 3px', borderRadius: 3 }}>H</span>
      </ToolbarBtn>
      <ToolbarBtn
        active={editor.isActive('code')}
        onClick={() => editor.chain().focus().toggleCode().run()}
        title="Code"
      >
        {'</>'}
      </ToolbarBtn>
      <div className="w-px h-4 bg-white/15 mx-0.5" />
      <ToolbarBtn
        active={editor.isActive('taskList')}
        onClick={() => editor.chain().focus().toggleTaskList().run()}
        title="Checklist"
      >
        ☑
      </ToolbarBtn>
    </div>
  )
}

function ToolbarBtn({
  children,
  active,
  onClick,
  title,
}: {
  children: React.ReactNode
  active: boolean
  onClick: () => void
  title: string
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-7 h-7 flex items-center justify-center rounded-md transition-colors"
      style={{
        background: active ? 'rgba(255,255,255,0.18)' : 'transparent',
        color: active ? '#fff' : 'rgba(240,236,229,0.8)',
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.1)'
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = 'transparent'
      }}
    >
      {children}
    </button>
  )
}

export function RichEditor({ note, onUpdate, onFocus }: RichEditorProps) {
  const [showToolbar, setShowToolbar] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: false,
        orderedList: false,
        listItem: false,
      }),
      Highlight.configure({ multicolor: false }),
      TaskList,
      TaskItem.configure({
        nested: false,
      }),
      Placeholder.configure({
        placeholder: 'Start typing...',
      }),
    ],
    content: note.content,
    onUpdate: ({ editor }) => {
      onUpdate(editor.getHTML())
    },
    onFocus,
    onSelectionUpdate: ({ editor }) => {
      setShowToolbar(!editor.state.selection.empty)
    },
    editorProps: {
      attributes: {
        class: 'outline-none min-h-[80px] flex-1',
      },
      handleKeyDown: (_view, event) => {
        if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key === 'h') {
          editor?.chain().focus().toggleHighlight().run()
          return true
        }
        return false
      },
    },
  }, [])

  useEffect(() => {
    if (editor && !editor.isDestroyed) {
      const currentHtml = editor.getHTML()
      if (currentHtml !== note.content && !editor.isFocused) {
        editor.commands.setContent(note.content)
      }
    }
  }, [editor, note.content])

  useEffect(() => {
    if (!editor) return
    const container = containerRef.current?.closest('[data-note-id]')
    if (!container) return
    const handlePointerDown = (e: Event) => {
      if ((e as PointerEvent).target instanceof HTMLElement) {
        const target = (e as PointerEvent).target as HTMLElement
        if (target.closest('.note__drag-handle') || target.closest('button')) {
          return
        }
      }
    }
    container.addEventListener('pointerdown', handlePointerDown)
    return () => container.removeEventListener('pointerdown', handlePointerDown)
  }, [editor])

  if (!editor) return null

  return (
    <>
      {/* Rendered outside the scroll container so it isn't clipped by overflow */}
      {showToolbar && <FloatingToolbar editor={editor} />}
      <div ref={containerRef} className="flex-1 px-3.5 pb-3 pt-1 overflow-y-auto relative">
        <EditorContent editor={editor} className="h-full" />
      </div>
    </>
  )
}
