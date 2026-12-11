import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { chapters } from '../data/curriculum'
import type { Role } from '../lib/types'
import { loadSettings, saveSettings } from '../lib/storage'

const roleLabels: Record<Role, string> = {
  visitor: 'بازدیدکننده',
  student: 'دانش‌آموز',
  teacher: 'معلم',
  school: 'مسئول مدرسه',
  parent: 'والد',
  moderator: 'ناظر محتوا',
  admin: 'مدیر اصلی',
}

const nav = [
  {
    title: 'یادگیری',
    items: [
      { to: '/curriculum', label: 'درس‌ها', icon: '📚' },
      { to: '/diagnostic', label: 'آزمون تشخیصی', icon: '🎯' },
      { to: '/lab', label: 'آزمایشگاه هندسی', icon: '📐' },
      { to: '/tutor', label: 'چت‌یار', icon: '💬' },
    ],
  },
  {
    title: 'تمرین',
    items: [
      { to: '/quiz', label: 'تمرین و آزمون', icon: '✏️' },
      { to: '/calculators', label: 'محاسبه‌گرها', icon: '🧮' },
      { to: '/fun', label: 'آیا می‌دانید؟', icon: '✨' },
    ],
  },
  {
    title: 'پیشرفت',
    items: [
      { to: '/dashboard', label: 'داشبورد من', icon: '📈' },
      { to: '/notes', label: 'یادداشت‌ها', icon: '📝' },
      { to: '/study', label: 'ابزار مطالعه', icon: '⏱️' },
    ],
  },
  {
    title: 'مجتمع و مدیریت',
    items: [
      { to: '/leaderboard', label: 'لیگ', icon: '🏆' },
      { to: '/teams', label: 'تیم‌های درسی', icon: '👥' },
      { to: '/teacher', label: 'پنل مدرسه', icon: '🏫' },
      { to: '/articles', label: 'مقالات', icon: '📰' },
      { to: '/history', label: 'تاریخ ریاضیات', icon: '🏺' },
    ],
  },
]

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [role, setRole] = useState<Role>(() => loadSettings().role)
  const [roleOpen, setRoleOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  function changeRole(next: Role) {
    setRole(next)
    const settings = loadSettings()
    saveSettings({ ...settings, role: next })
    window.dispatchEvent(new CustomEvent('riyazhiyar:settings-changed', { detail: { role: next } }))
    setRoleOpen(false)
  }

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ chapter, lesson })))
    return chapters.flatMap((chapter) =>
      chapter.lessons
        .filter((lesson) => `${lesson.title} ${lesson.summary}`.toLowerCase().includes(query))
        .map((lesson) => ({ chapter, lesson })),
    )
  }, [searchQuery])

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="icon-btn mobile-menu-btn" onClick={() => setMobileOpen((value) => !value)} aria-label="منو">
            ☰
          </button>
          <Link to="/" className="brand" aria-label="ریاضی‌یار نهم — خانه">
            <span className="brand-mark" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M4 20V4M4 20h16" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M7 16l4-7 3 4 3-3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="brand-name">ریاضی‌یار نهم</span>
              <span className="brand-sub block">یادگیری ریاضی، قدم‌به‌قدم</span>
            </span>
          </Link>
          <nav className="topnav" aria-label="پیوندهای اصلی">
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>خانه</NavLink>
            <NavLink to="/curriculum" className={({ isActive }) => (isActive ? 'active' : '')}>درس‌ها</NavLink>
            <NavLink to="/quiz" className={({ isActive }) => (isActive ? 'active' : '')}>تمرین</NavLink>
            <NavLink to="/lab" className={({ isActive }) => (isActive ? 'active' : '')}>آزمایشگاه</NavLink>
            <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>پیشرفت</NavLink>
          </nav>
          <div className="top-actions">
            <div className="relative">
              <button className="btn btn-ghost label-btn !min-h-[40px] !px-3" onClick={() => setRoleOpen((value) => !value)} aria-haspopup="listbox">
                <span className="text-xs text-muted mr-1">حالت</span>
                {roleLabels[role]}
                <span aria-hidden="true">▾</span>
              </button>
              {roleOpen ? (
                <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-52 rounded-2xl border border-line bg-surface p-1.5 shadow-lg" role="listbox">
                  <p className="px-3 py-1.5 text-[11px] font-bold text-muted uppercase tracking-wider">نقش نمایشی</p>
                  {(Object.keys(roleLabels) as Role[]).map((item) => (
                    <button
                      key={item}
                      role="option"
                      aria-selected={role === item}
                      onClick={() => changeRole(item)}
                      className={`w-full rounded-xl px-3 py-2 text-sm text-right font-medium ${
                        role === item ? 'bg-primary-soft text-primary' : 'text-ink-soft hover:bg-surface-2'
                      }`}
                    >
                      {roleLabels[item]}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button className="icon-btn" aria-label="جست‌وجو" onClick={() => setSearchOpen(true)}>
              ⌕
            </button>
            <Link to="/settings" className="icon-btn" aria-label="تنظیمات">
              ⚙
            </Link>
            <Link to="/dashboard" className="btn btn-primary !min-h-[40px] !px-4">
              پیشرفت من
            </Link>
          </div>
        </div>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-30 bg-ink/30 backdrop-blur-sm md:hidden" onClick={() => setMobileOpen(false)}>
          <div className="h-full w-[290px] max-w-[85vw] bg-surface p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold">منو</span>
              <button className="icon-btn" onClick={() => setMobileOpen(false)} aria-label="بستن منو">
                ✕
              </button>
            </div>
            {nav.map((section) => (
              <div key={section.title} className="side-section">
                <div className="sidebar-title">{section.title}</div>
                <nav className="flex flex-col gap-1">
                  {section.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                          isActive ? 'bg-primary-soft text-primary' : 'text-ink-soft'
                        }`
                      }
                    >
                      <span aria-hidden="true">{item.icon}</span>
                      {item.label}
                    </NavLink>
                  ))}
                </nav>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="workspace">
        <div className="workspace-with-sidebar">
          <aside className="sidebar hidden lg:block" aria-label="منوی درس‌ها">
            {nav.map((section) => (
              <div key={section.title} className="side-section">
                <div className="sidebar-title">{section.title}</div>
                <nav className="flex flex-col gap-1">
                  {section.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                          isActive ? 'bg-surface text-primary shadow-sm' : 'text-ink-soft hover:bg-surface/70'
                        }`
                      }
                    >
                      <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
                </nav>
              </div>
            ))}
            <div className="card-soft mt-5 p-4">
              <p className="text-xs font-bold text-primary">راهنما</p>
              <p className="mt-1 text-xs leading-6 text-muted">اگر تازه‌کارید، از آزمون تشخیصی شروع کنید؛ مسیر یادگیری را برایتان ترتیب می‌دهیم.</p>
            </div>
          </aside>
          <main className="min-w-0 flex-1">
            <Outlet />
          </main>
        </div>
      </div>


      {searchOpen ? (
        <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-label="جست‌وجو" onClick={() => setSearchOpen(false)}>
          <div className="dialog !w-[min(620px,100%)]" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold">جست‌وجو در سایت</h3>
                <p className="mt-1 text-sm text-muted">درس‌ها را بر اساس عنوان یا مبحث پیدا کن.</p>
              </div>
              <button className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="بستن جست‌وجو">✕</button>
            </div>
            <div className="mt-4">
              <input
                autoFocus
                className="w-full rounded-xl border border-line bg-surface-2 px-4 py-3 text-right focus:border-primary"
                placeholder="مثلاً: قند، مثلثات، نماد ±"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="واژه‌ی جست‌وجو"
              />
              <div className="mt-3 max-h-80 overflow-auto space-y-2">
                {searchResults.length ? searchResults.map((item) => (
                  <Link key={item.lesson.id} to={`/lesson/${item.lesson.id}`} onClick={() => setSearchOpen(false)} className="block rounded-xl border border-line bg-surface p-4 hover:border-primary/40">
                    <span className="text-[11px] font-bold text-muted">فصل {item.chapter.number}</span>
                    <span className="mt-0.5 block text-sm font-bold">{item.lesson.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-muted">{item.lesson.summary}</span>
                  </Link>
                )) : (
                  <p className="py-6 text-center text-sm text-muted">نتیجه‌ای پیدا نشد. کلمه‌ای دیگر امتحان کن.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <footer className="site-footer">
        <div className="inner">
          <div>
            <p className="font-bold text-ink">ریاضی‌یار نهم</p>
            <p className="mt-1 max-w-sm leading-6">یک محیط آزاد برای یادگیری ریاضی پایه‌ی سوم؛ بدون نیاز به حساب‌های پولی. محتوای آموزشی قابل بازبینی و تطبیق با نسخه‌ی چاپی کتاب درسی است.</p>
          </div>
          <div>
            <h4>شروع سریع</h4>
            <ul>
              <li><Link to="/diagnostic">آزمون تشخیصی</Link></li>
              <li><Link to="/curriculum">فهرست درس‌ها</Link></li>
              <li><Link to="/lab">آزمایشگاه هندسی</Link></li>
            </ul>
          </div>
          <div>
            <h4>مشورت و محدودیت‌ها</h4>
            <ul>
              <li><Link to="/settings">حالت‌های آزمایشی و محدودیت‌ها</Link></li>
              <li><Link to="/help">راهنمای استفاده</Link></li>
              <li><Link to="/articles">منابع و مجوزها</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  )
}
