import { useEffect, useState } from 'react'

type Theme = 'dark' | 'light'
const preferenceKey = 'ranfession-theme'

function getInitialTheme(): Theme {
  try {
    return localStorage.getItem(preferenceKey) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function ThemeControl() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    try {
      localStorage.setItem(preferenceKey, theme)
    } catch {
      // Theme still works for this visit when storage is unavailable.
    }
  }, [theme])

  const nextTheme = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      className="theme-button"
      type="button"
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
      onClick={() => setTheme(nextTheme)}
    >
      <span aria-hidden="true">{nextTheme === 'light' ? '☼' : '☾'}</span>
      <span>{nextTheme === 'light' ? 'Light' : 'Dark'}</span>
    </button>
  )
}
