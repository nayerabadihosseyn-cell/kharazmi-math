import { useCallback, useEffect, useState } from 'react'
import type { AppState } from '../lib/types'
import { loadState, loadSettings, saveState, saveSettings } from '../lib/storage'

export function useAppState() {
  const [state, setState] = useState<AppState>(() => loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  const update = useCallback((updater: (current: AppState) => AppState) => {
    setState((current) => updater(current))
  }, [])

  return { state, setState, update }
}

export function useSettings() {
  const [settings, setSettings] = useState(() => loadSettings())
  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  useEffect(() => {
    const sync = () => setSettings(loadSettings())
    window.addEventListener('riyazhiyar:settings-changed', sync)
    return () => window.removeEventListener('riyazhiyar:settings-changed', sync)
  }, [])

  return { settings, setSettings }
}
