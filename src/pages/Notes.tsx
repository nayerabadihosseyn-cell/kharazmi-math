import { useEffect, useMemo, useState } from 'react'
import { useAppState } from '../hooks/useAppState'
import { Badge, Button, Card, EmptyState, SectionHead } from '../components/UI'
import { createNote } from '../lib/storage'

export function Notes() {
  const { state, update } = useAppState()
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tags, setTags] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const notes = useMemo(() => {
    const filtered = state.notes.filter((note) => {
      const haystack = `${note.title} ${note.body} ${note.tags.join(' ')}`.toLowerCase()
      return !query.trim() || haystack.includes(query.trim().toLowerCase())
    })
    return filtered.sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)
  }, [state.notes, query])

  const selected = notes.find((note) => note.id === selectedId) ?? null

  useEffect(() => {
    if (selectedId && !state.notes.some((note) => note.id === selectedId)) setSelectedId(null)
  }, [state.notes, selectedId])

  useEffect(() => {
    if (!selectedId) return
    const note = state.notes.find((item) => item.id === selectedId)
    if (!note) return
    setTitle(note.title)
    setBody(note.body)
    setTags(note.tags.join(', '))
  }, [selectedId, state.notes])

  const save = (pin = false) => {
    if (!selectedId) return
    const cleanTags = tags.split(',').map((tag) => tag.trim()).filter(Boolean)
    update((previous) => ({
      ...previous,
      notes: previous.notes.map((note) =>
        note.id === selectedId ? { ...note, title: title.trim() || 'یادداشت بدون عنوان', body, tags: cleanTags, pinned: pin || note.pinned, updatedAt: Date.now() } : note,
      ),
    }))
    setNotice('یادداشت ذخیره شد.')
  }

  const newNote = () => {
    const note = createNote({ title: 'یادداشت جدید', body: '' })
    update((previous) => ({ ...previous, notes: [note, ...previous.notes] }))
    setSelectedId(note.id)
    setNotice('یادداشت جدید ساخته شد.')
  }

  const removeNote = (id: string) => {
    update((previous) => ({ ...previous, notes: previous.notes.filter((note) => note.id !== id) }))
    if (selectedId === id) setSelectedId(null)
  }

  const exportNotes = () => {
    const payload = JSON.stringify({ version: 1, exportedAt: Date.now(), notes: state.notes }, null, 2)
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'riyazhiyar-notes.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <SectionHead eyebrow="فضای شخصی" title="دفترچه یادداشت" description="نکته‌های خودت را بنویس، برچسب بزن و بعداً پیدا کن. یادداشت‌ها روی همین دستگاه نگه داشته می‌شوند و بدون اتصال هم کار می‌کنند." />
      <div className="notes-layout">
        <aside className="space-y-3">
          <Card className="p-4">
            <div className="search-field">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input className="pr-3" placeholder="جست‌وجو در یادداشت‌ها…" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="جست‌وجو" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="primary" className="!min-h-[40px]" onClick={newNote}>+ یادداشت جدید</Button>
              <Button variant="ghost" className="!min-h-[40px]" onClick={exportNotes}>خروجی JSON</Button>
            </div>
            {notice ? <p className="mt-3 text-xs text-mint">{notice}</p> : null}
          </Card>
          <div className="flex flex-col gap-2 max-h-[65vh] overflow-auto pr-1">
            {notes.length ? (
              notes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => setSelectedId(note.id)}
                  className={`note-item text-right w-full ${selectedId === note.id ? 'border-primary/40 bg-primary-soft/40' : ''}`}
                >
                  <span className="block text-sm font-bold leading-5">{note.title}</span>
                  <span className="mt-1 block text-xs leading-5 text-muted">{note.body}</span>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {note.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} tone="neutral">{tag}</Badge>
                    ))}
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-line p-5 text-sm text-muted">
                {query ? 'یادداشتی با این جست‌وجو پیدا نشد.' : 'هنوز یادداشتی نداری. اولین یادداشت را بساز.'}
              </div>
            )}
          </div>
          {state.notes.length ? (
            <Button variant="danger" className="w-full" onClick={() => {
              if (window.confirm('همه‌ی یادداشت‌ها پاک شوند؟ این کار قابل بازگشت نیست.')) {
                update((previous) => ({ ...previous, notes: [] }))
                setSelectedId(null)
              }
            }}>
              پاک‌کردن همه
            </Button>
          ) : null}
        </aside>

        <section className="min-w-0">
          {selected ? (
            <Card className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="block flex-1">
                  <span className="field-label">عنوان</span>
                  <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="عنوان یادداشت" />
                </label>
                <div className="flex gap-2">
                  <Button variant="ghost" className="!min-h-[42px]" onClick={() => save(true)}>نشانک</Button>
                  <Button variant="primary" className="!min-h-[42px]" onClick={() => save()}>ذخیره</Button>
                </div>
              </div>
              <label className="field-label mt-4 block" htmlFor="note-body">محتوا</label>
              <textarea
                id="note-body"
                className="mt-2 w-full min-h-[300px] rounded-2xl border border-line bg-surface-2 p-4 text-sm leading-8"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder="نکته، فرمول، یا سؤالی که برای تمرین کردن داری…"
              />
              <label className="field-label mt-4 block" htmlFor="note-tags">برچسب‌ها (با ویرگول)</label>
              <input id="note-tags" className="input mt-2" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="مثلاً: قند، تمرین، خطای رایج" />
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-xs text-muted">آخرین ویرایش: {formatLocalDate(selected.updatedAt)}</p>
                <div className="flex gap-2">
                  <Button variant="danger" className="!min-h-[40px]" onClick={() => removeNote(selected.id)}>حذف</Button>
                  <Button variant="primary" className="!min-h-[40px]" onClick={() => save()}>ذخیره تغییرات</Button>
                </div>
              </div>
            </Card>
          ) : (
            <EmptyState
              emoji="📝"
              title="یک یادداشت جدید شروع کن"
              action={<Button variant="primary" onClick={newNote}>+ یادداشت جدید</Button>}
            >
              یادداشت‌ها به‌صورت محلی روی دستگاهت ذخیره می‌شوند؛ برای همگام‌سازی بین دستگاه‌ها به لایه‌ی پشتیبان نیاز دارند.
            </EmptyState>
          )}
        </section>
      </div>
    </div>
  )
}

function formatLocalDate(timestamp: number): string {
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(timestamp))
}
