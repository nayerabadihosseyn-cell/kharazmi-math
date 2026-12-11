import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AppShell } from './components/Layout'
import { Button } from './components/UI'
import { Home } from './pages/Home'
import { Diagnostic } from './pages/Diagnostic'
import { Curriculum } from './pages/Curriculum'
import { Lesson } from './pages/Lesson'
import { Lab } from './pages/Lab'
import { Tutor } from './pages/Tutor'
import { Quiz } from './pages/Quiz'
import { Dashboard } from './pages/Dashboard'
import { Notes } from './pages/Notes'
import { Study } from './pages/Study'
import { Calculators } from './pages/Calculators'
import { Fun } from './pages/Fun'
import { History } from './pages/History'
import { Leaderboard } from './pages/Leaderboard'
import { Teams } from './pages/Teams'
import { Teacher } from './pages/Teacher'
import { Parent } from './pages/Parent'
import { Articles } from './pages/Articles'
import { Settings } from './pages/Settings'
import { Help } from './pages/Help'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Home />} />
          <Route path="/diagnostic" element={<Diagnostic />} />
          <Route path="/curriculum" element={<Curriculum />} />
          <Route path="/lesson/:lessonId" element={<Lesson />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/tutor" element={<Tutor />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/calculators" element={<Calculators />} />
          <Route path="/fun" element={<Fun />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/study" element={<Study />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/teacher" element={<Teacher />} />
          <Route path="/parent" element={<Parent />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/help" element={<Help />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  )
}

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="empty-state error-state">
        <div className="emoji" aria-hidden="true">🧭</div>
        <h3>این صفحه پیدا نشد</h3>
        <p>شاید نشانی عوض شده باشد. می‌توانی از فهرست درس‌ها شروع کنی.</p>
        <Button className="mt-4" onClick={() => (window.location.href = '/')}>
          بازگشت به خانه
        </Button>
      </div>
    </div>
  )
}
