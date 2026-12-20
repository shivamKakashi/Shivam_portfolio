import { lazy, Suspense, useEffect, useState } from 'react'
import { THEME_KEY, initialTheme, type Theme } from './themes'
import { LAYOUT_KEY, initialLayout, type LayoutId } from './layouts'
import Classic from './Classic'
import ScrollRuler from './ScrollRuler'
import { useMediaQuery } from './hooks'

// Layouts 2 and 3 are only downloaded when someone picks them.
const Story = lazy(() => import('./Story'))
const Lite = lazy(() => import('./Lite'))

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Private browsing can block storage; the choice still applies for this visit.
  }
}

export default function App() {
  const [theme, setTheme] = useState(initialTheme)
  const [layout, setLayout] = useState(initialLayout)
  // Same width as ruler.css. Smaller screens never see the ruler, so they skip its work too.
  const wide = useMediaQuery('(min-width: 1100px)')

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.themeColor)
  }, [theme])

  const changeTheme = (t: Theme) => {
    if (t.id === theme.id) return
    const root = document.documentElement
    root.classList.add('theming')
    root.dataset.theme = t.id
    window.setTimeout(() => root.classList.remove('theming'), 650)
    save(THEME_KEY, t.id)
    setTheme(t)
  }

  const changeLayout = (l: LayoutId) => {
    if (l === layout) return
    save(LAYOUT_KEY, l)
    window.scrollTo({ top: 0, behavior: 'instant' })
    setLayout(l)
  }

  const props = { theme, onTheme: changeTheme, layout, onLayout: changeLayout }
  // The ruler is keyed by layout so it measures the new page's sections after a switch.
  return (
    <>
      {layout === 'classic' ? (
        <Classic {...props} />
      ) : (
        <Suspense fallback={<div className="layout-loading" />}>{layout === 'story' ? <Story {...props} /> : <Lite {...props} />}</Suspense>
      )}
      {wide && <ScrollRuler key={layout} />}
    </>
  )
}
