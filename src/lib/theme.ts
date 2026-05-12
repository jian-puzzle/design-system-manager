import type { Theme } from './types'

const KEY = 'dsm.theme'

export function getStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'dark'
  const v = localStorage.getItem(KEY)
  return v === 'light' ? 'light' : 'dark'
}

export function setTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme)
  try {
    localStorage.setItem(KEY, theme)
  } catch {}
}
