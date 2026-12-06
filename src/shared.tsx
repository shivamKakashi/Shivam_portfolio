// Pieces shared by both layouts: icons, reveal effects, scroll hooks and the header.
import { useEffect, useState, type CSSProperties } from 'react'
import { themes, type Theme } from './themes'
import type { LayoutId } from './layouts'

/* ---------- Small pieces ---------- */

export function Mark() {
  // A circle with its lower half filled: the site's logo mark.
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M2 12a10 10 0 0 0 20 0z" fill="currentColor" />
    </svg>
  )
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

export function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}

/** Headline whose lines slide up out of a mask. */
export function Reveal({ lines, as: Tag = 'h2', className }: { lines: React.ReactNode[]; as?: 'h1' | 'h2'; className?: string }) {
  return (
    <Tag className={`mask ${className ?? ''}`}>
      {lines.map((l, i) => (
        <span className="mask-line" key={i}>
          <span style={{ '--i': i } as CSSProperties}>{l}</span>
        </span>
      ))}
    </Tag>
  )
}

/* ---------- Header ---------- */

export function ThemePicker({ theme, onChange }: { theme: Theme; onChange: (t: Theme) => void }) {
  return (
    <div className="themes" role="radiogroup" aria-label="Colour theme">
      {themes.map((t) => (
        <button
          key={t.id}
          role="radio"
          aria-checked={t.id === theme.id}
          aria-label={`${t.name} theme`}
          title={t.name}
          className={`swatch ${t.id === theme.id ? 'on' : ''}`}
          style={{ '--s1': t.swatch[0], '--s2': t.swatch[1], '--s3': t.swatch[2] } as CSSProperties}
          onClick={() => onChange(t)}
        />
      ))}
    </div>
  )
}

function LayoutPicker({ layout, onChange }: { layout: LayoutId; onChange: (l: LayoutId) => void }) {
  const options: { id: LayoutId; name: string; icon: React.ReactNode }[] = [
    {
      id: 'classic',
      name: 'Layout 1: Bento',
      icon: (
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.2" />
          <rect x="9" y="1.5" width="5.5" height="5.5" rx="1.2" />
          <rect x="1.5" y="9" width="13" height="5.5" rx="1.2" />
        </svg>
      ),
    },
    {
      id: 'story',
      name: 'Layout 2: Story',
      icon: (
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <rect x="1.5" y="1.5" width="13" height="7" rx="1.2" />
          <rect x="1.5" y="10.5" width="13" height="1.5" rx=".75" />
          <rect x="1.5" y="13.5" width="8" height="1.5" rx=".75" />
        </svg>
      ),
    },
    {
      id: 'lite',
      name: 'Layout 3: Lite, no 3D',
      icon: (
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <rect x="1.5" y="2" width="13" height="2" rx="1" />
          <rect x="1.5" y="7" width="13" height="2" rx="1" />
          <rect x="1.5" y="12" width="8" height="2" rx="1" />
        </svg>
      ),
    },
  ]
  return (
    <div className="layouts" role="radiogroup" aria-label="Layout">
      {options.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={o.id === layout}
          aria-label={o.name}
          title={o.name}
          className={o.id === layout ? 'on' : ''}
          onClick={() => onChange(o.id)}
        >
          {o.icon}
        </button>
      ))}
    </div>
  )
}

export type HeaderProps = {
  theme: Theme
  onTheme: (t: Theme) => void
  layout: LayoutId
  onLayout: (l: LayoutId) => void
}

export function Header({
  theme,
  onTheme,
  layout,
  onLayout,
  links,
  cta,
  overDark = false,
}: HeaderProps & { links: { id: string; label: string }[]; cta: string; overDark?: boolean }) {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <header className={`nav ${solid ? 'nav--solid' : overDark ? 'nav--light' : ''}`}>
      <a href="#top" className="brand">
        <Mark /> <span className="brand-name">shivam</span>
      </a>
      <nav className="nav-links">
        {links.map((n) => (
          <a key={n.id} href={`#${n.id}`}>
            {n.label}
          </a>
        ))}
      </nav>
      <div className="nav-end">
        <LayoutPicker layout={layout} onChange={onLayout} />
        <ThemePicker theme={theme} onChange={onTheme} />
        <a className="pill pill--glass nav-cta" href={`#${cta}`}>
          Say hello <Arrow />
        </a>
      </div>
    </header>
  )
}
