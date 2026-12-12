import { useEffect, useMemo, useState } from 'react'
import { chapters } from '../data/curriculum'
import type { Assignment } from '../lib/types'
import { useAppState } from '../hooks/useAppState'
import { useSettings } from '../hooks/useAppState'
import { Badge, Button, Card, EmptyState, SectionHead, Tabs } from '../components/UI'
import { formatDate, uid } from '../lib/storage'
import {
  backendConfigured,
  createAnnouncement,
  createAssignment,
  getSession,
  listAnnouncements,
  listAssignments,
} from '../lib/backend'
import type { AnnouncementRow, AssignmentRow } from '../lib/backend'

const CLASSES = [
  { id: 'c1', name: 'گروه نمونه ۱', students: 26, level: 'متوسط' },
  { id: 'c2', name: 'گروه نمونه ۲', students: 24, level: 'متوسط' },
  { id: 'c3', name: 'گروه نمونه ۳', students: 22, level: 'پایه‌ای' },
]

export function Teacher() {
  const { state, update } = useAppState()
  const { settings } = useSettings()
  const [tab, setTab] = useState('classes')
  const [title, setTitle] = useState('')
  const [chapterId, setChapterId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [activeClassId, setActiveClassId] = useState('c1')
  const [remote, setRemote] = useState<{ assignments: AssignmentRow[] | null; announcements: AnnouncementRow[] | null }>({
    assignments: null,
    announcements: null,
  })
  const connected = backendConfigured && Boolean(getSession())
  const remoteAssignments = remote.assignments
  const remoteAnnouncements = remote.announcements

  useEffect(() => {
    if (!connected) {
      setRemote({ assignments: null, announcements: null })
      return
    }
    let cancelled = false
    Promise.all([listAssignments(activeClassId), listAnnouncements(activeClassId)])
      .then(([assignments, announcements]) => {
        if (!cancelled) setRemote({ assignments, announcements })
      })
      .catch(() => {
        if (!cancelled) setRemote({ assignments: null, announcements: null })
      })
    return () => { cancelled = true }
  }, [connected, activeClassId])

  const assignments = state.assignments
  const isStaff = settings.role === 'teacher' || settings.role === 'school' || settings.role === 'admin'

  const audit = useMemo(() => {
    const entries = assignments.map((assignment) => ({
      id: assignment.id,
      at: assignment.createdAt,
      text: `تکلیف «${assignment.title}» ایجاد شد${assignment.lessonId ? '' : ''}`,
    }))
    return entries.sort((a, b) => b.at - a.at).slice(0, 12)
  }, [assignments])

  async function submitAssignment() {
    if (!title.trim()) {
      setNotice('برای ایجاد تکلیف، یک عنوان وارد کن.')
      return
    }
    if (remoteAssignments !== null) {
      try {
        await createAssignment(activeClassId, title, '', dueDate || null)
        setTitle('')
        setChapterId('')
        setDueDate('')
        setNotice('تکلیف در پایگاه داده ثبت شد.')
      } catch {
        setNotice('ثبت تکلیف در پایگاه داده ممکن نشد؛ اتصال را بررسی کن.')
      }
      return
    }
    const assignment: Assignment = {
      id: uid('assignment'),
      title: title.trim(),
      chapterId: chapterId || undefined,
      dueDate,
      createdAt: Date.now(),
    }
    update((previous) => ({ ...previous, assignments: [assignment, ...previous.assignments] }))
    setTitle('')
    setChapterId('')
    setDueDate('')
    setNotice('تکلیف ثبت شد.')
  }

  async function submitAnnouncement() {
    const text = announcement.trim()
    if (!text) return
    if (remoteAnnouncements !== null) {
      try {
        const heading = text.split('\n')[0].slice(0, 60) || 'اطلاعیه'
        await createAnnouncement(activeClassId, heading, text)
        setAnnouncement('')
        setNotice('اطلاعیه در پایگاه داده ثبت شد.')
      } catch {
        setNotice('ثبت اطلاعیه در پایگاه داده ممکن نشد؛ اتصال را بررسی کن.')
      }
      return
    }
    update((previous) => ({
      ...previous,
      announcements: [{ id: uid('announcement'), text, at: Date.now() }, ...previous.announcements],
    }))
    setAnnouncement('')
    setNotice('اطلاعیه در همین مرورگر ثبت شد.')
  }

  if (!isStaff) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="p-6">
          <Badge tone="amber">دسترسی محدود</Badge>
          <h3 className="mt-3 text-lg font-bold">این پنل برای نقش‌های آموزشی است</h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            پنل مدرسه برای معلم، مسئول مدرسه و مدیر طراحی شده تا فقط اطلاعات کلاس‌های مجاز را ببیند. در حالت نمایشی می‌توانی از منوی «حالت» در نوار بالا نقش «معلم» را انتخاب کنی و رابط این بخش را ببینی.
          </p>
          <p className="mt-2 text-xs leading-6 text-muted">داده‌های این صفحه نمونه‌اند و به هیچ کلاس واقعی وصل نیستند.</p>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <SectionHead
        eyebrow="پنل آموزشی"
        title="پنل مدرسه"
        description="در این نسخه، داده‌های کلاس نمونه‌اند و با هیچ سیستم واقعی هماهنگ نمی‌شوند. برای استفاده‌ی واقعی، لایه‌ی پشتیبان (Supabase) و سیاست‌های دسترسی لازم است."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {CLASSES.map((item) => (
          <Card key={item.id} className="p-4">
            <p className="text-xs font-bold text-muted">کلاس نمونه</p>
            <h3 className="mt-1 text-base font-bold">{item.name}</h3>
            <p className="mt-1 text-sm text-muted">سطح: {item.level}</p>
            <p className="mt-3 text-2xl font-black">{item.students}<span className="text-sm text-muted"> دانش‌آموز</span></p>
            <Badge tone="neutral">داده‌ی نمونه</Badge>
          </Card>
        ))}
      </div>

      <Tabs tabs={[{ id: 'classes', label: 'کلاس‌ها' }, { id: 'assignments', label: 'تکلیف‌ها' }, { id: 'announcements', label: 'اطلاعیه‌ها' }, { id: 'audit', label: 'گزارش' }]} active={tab} onChange={setTab} />

      {tab === 'classes' ? (
        <Card className="mt-5 p-5">
          <h3 className="text-sm font-bold">پیگیری کلاس‌ها</h3>
          <p className="mt-1 text-xs leading-6 text-muted">
            در نسخه‌ی واقعی، معلم فقط داده‌های دانش‌آموزانی را می‌بیند که به پیگیری آن‌ها مجاز است. اینجا آمار کلاس‌ها نمونه است و به‌صورت فردی هیچ داده‌ی واقعی‌ای نمایش داده نمی‌شود.
          </p>
          <div className="mt-3 overflow-x-auto rounded-xl border border-line">
            <table>
              <thead>
                <tr><th>کلاس</th><th>تعداد</th><th>سطح</th><th>وضعیت</th></tr>
              </thead>
              <tbody>
                {CLASSES.map((item) => (
                  <tr key={item.id}>
                    <td className="font-semibold">{item.name}</td>
                    <td className="num">{item.students}</td>
                    <td>{item.level}</td>
                    <td><Badge tone="neutral">داده‌ی نمونه</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {tab === 'assignments' ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
          <Card className="p-5">
            <h3 className="text-sm font-bold">ایجاد تکلیف</h3>
            <label className="field-label mt-3" htmlFor="assignment-title">عنوان</label>
            <input id="assignment-title" className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="مثلاً: تمرین فصل ۳" />
            <label className="field-label mt-3" htmlFor="assignment-chapter">فصل مرتبط</label>
            <select id="assignment-chapter" className="select" value={chapterId} onChange={(event) => setChapterId(event.target.value)}>
              <option value="">انتخاب نکن</option>
              {chapters.map((chapter) => (
                <option key={chapter.id} value={chapter.id}>{chapter.number}. {chapter.title}</option>
              ))}
            </select>
            <label className="field-label mt-3" htmlFor="assignment-due">موعد تحویل</label>
            <input id="assignment-due" type="date" className="input" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
            <Button
              variant="primary"
              className="mt-4 w-full !min-h-[44px]"
              onClick={() => { void submitAssignment() }}
            >
              ثبت تکلیف
            </Button>
            {notice ? <p className="mt-2 text-xs text-mint">{notice}</p> : null}
          </Card>
          <div className="space-y-3">
            {remoteAssignments !== null ? (
              remoteAssignments.length ? (
                remoteAssignments.map((item) => (
                  <Card key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        ثبت در {formatDate(Date.parse(item.createdAt))}
                        {item.dueAt ? ` · موعید ${formatDate(Date.parse(item.dueAt))}` : ''}
                      </p>
                    </div>
                    <Badge tone="mint">از پایگاه داده</Badge>
                  </Card>
                ))
              ) : (
                <EmptyState emoji="📋" title="هنوز تکلیفی در این کلاس ثبت نشده">
                  با فرم بالا اولین تکلیف را بساز.
                </EmptyState>
              )
            ) : assignments.length ? (
              assignments.map((assignment) => (
                <Card key={assignment.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="text-sm font-bold">{assignment.title}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {assignment.chapterId ? `فصل ${chapters.find((chapter) => chapter.id === assignment.chapterId)?.number ?? '—'}` : 'بدون فصل'} · ثبت در {formatDate(assignment.createdAt)}
                      {assignment.dueDate ? ` · موعید ${assignment.dueDate}` : ''}
                    </p>
                  </div>
                  <Button variant="danger" className="!min-h-[38px] !px-3" onClick={() => update((previous) => ({ ...previous, assignments: previous.assignments.filter((item) => item.id !== assignment.id) }))}>حذف</Button>
                </Card>
              ))
            ) : (
              <EmptyState emoji="📋" title="هنوز تکلیفی ثبت نشده">
                با فرم بالا اولین تکلیف را بساز.
              </EmptyState>
            )}
          </div>
        </div>
      ) : null}

      {tab === 'announcements' ? (
        <div className="mt-5 grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
          <Card className="p-5">
            <h3 className="text-sm font-bold">اطلاعیه‌ی جدید</h3>
            <label className="field-label mt-3" htmlFor="announcement">متن اطلاعیه</label>
            <textarea
              id="announcement"
              className="mt-2 min-h-[140px] rounded-xl border border-line bg-surface-2 p-3 text-sm leading-7"
              value={announcement}
              onChange={(event) => setAnnouncement(event.target.value)}
              placeholder="مثلاً: آزمون کوتاه فصل ۳ روز جمعه برگزار می‌شود."
            />
            <Button
              variant="primary"
              className="mt-3 w-full !min-h-[44px]"
              onClick={() => { void submitAnnouncement() }}
            >
              ذخِره
            </Button>
            <p className="mt-3 text-[11px] leading-5 text-muted">ارسال اطلاعیه به کلاس‌ها به پشتیبان و سیستم اعلان نیاز دارد.</p>
          </Card>
          <div className="space-y-3">
            {remoteAnnouncements !== null ? (
              remoteAnnouncements.length ? (
                remoteAnnouncements.map((item) => (
                  <Card key={item.id} className="p-4">
                    <p className="text-sm font-bold">{item.title}</p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6">{item.body ?? ''}</p>
                    <p className="mt-2 text-xs text-muted">{formatDate(Date.parse(item.createdAt))} · از پایگاه داده</p>
                  </Card>
                ))
              ) : (
                <Card className="p-4 text-sm text-muted">هنوز اطلاعیه‌ای در این کلاس ثبت نشده است.</Card>
              )
            ) : state.announcements.length ? (
              state.announcements.map((item) => (
                <Card key={item.id} className="p-4">
                  <p className="text-sm leading-6">{item.text}</p>
                  <p className="mt-2 text-xs text-muted">{formatDate(item.at)}</p>
                </Card>
              ))
            ) : (
              <Card className="p-4 text-sm text-muted">هنوز اطلاعیه‌ای ثبت نشده است.</Card>
            )}
          </div>
          <Card className="p-5">
            <h3 className="text-sm font-bold">راهنمای اطلاعیه‌های مناسب</h3>
            <ul className="mt-3 space-y-2 text-xs leading-6 text-muted">
              <li>• موعد و مکان دقیق آزمون یا جلسه را بنویس.</li>
              <li>• از اطلاعیه برای درخواست اطلاعات حساس استفاده نکن.</li>
              <li>• برای تغییر مهم، اطلاعیه‌ی قبلی را اصلاح یا لغو کن.</li>
            </ul>
          </Card>
        </div>
      ) : null}

      {tab === 'audit' ? (
        <Card className="mt-5 p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-bold">گزارش حسابرسی محلی</h3>
            <Badge tone="neutral">ذخیره‌سازی محلی</Badge>
          </div>
          <p className="mt-1 text-xs leading-6 text-muted">
            این گزارش فقط روی همین دستگاه است و در نسخه‌ی واقعی باید روی سرور نگه داشته شود تا از دست‌دادن داده جلوگیری شود.
          </p>
          <div className="mt-3 space-y-2">
            {audit.length ? audit.map((entry) => (
              <div key={entry.id} className="flex items-start justify-between gap-3 border-b border-line/60 pb-2 text-xs last:border-0">
                <span className="text-ink-soft">{entry.text}</span>
                <span className="shrink-0 text-muted">{formatDate(entry.at)}</span>
              </div>
            )) : <p className="text-sm text-muted">هنوز فعالیتی ثبت نشده.</p>}
          </div>
        </Card>
      ) : null}
    </div>
  )
}
