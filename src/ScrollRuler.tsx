// A ruler down the right edge of the page, shared by all three layouts.
// Normally the ruler moves with the page, one tick per 1% of it, and a marker shows how far
// you have scrolled. The page's name sits large at the top right, and the list of sections
// sits at the bottom right with the current one lit.
// Hover the ruler or the list: the ruler shrinks to show the whole page, a box marks the part
// on screen, and every title's letters fly to the place on the ruler where that section is.
// Click a title, or a point on the ruler, to go there.
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { onScrollFrame } from './hooks'
import { profile } from './data'
import './ruler.css'

const LABELS: Record<string, string> = {
  top: profile.name,
  about: 'About',
  why: 'Why me',
  approach: 'Approach',
  work: 'Work',
  experience: 'Experience',
  toolkit: 'Toolkit',
  open: 'Open source',
  running: 'Running',
  know: 'Good to know',
  faq: 'FAQ',
  contact: 'Contact',
}

const BIG = 34 // the current section's font size, in px
const SMALL = 16 / BIG // the lists' size, as a scale of BIG
const UPRIGHT = 20 / BIG // a title standing in the ruler, as a scale of BIG
const ROW = 20 // the lists' line spacing
const PAST = 76 // centre of the first passed section, at the top right
const DROP = 26 // from the last passed section down to the current one
const BELOW = 40 // from a section's start down to its title in the ruler
const GAP = 14 // between the titles and the ruler
const RULER = 56 // the ruler's width: --ruler-w in ruler.css
const LEAD = 0.22 // a section is current once its start is this far up the screen
const STAGGER = 22 // ms between letters when a title changes place

type Mark = { id: string; label: string; top: number }
type Glyph = { ch: string; x: number; w: number } // x: from the word's left edge, at BIG
type Word = { width: number; glyphs: Glyph[] }
// How a title is set: in a row ending at `right`, centred on `y`; or standing up in the
// ruler, centred on `x`, starting at `y` and reading upwards.
type Place = { up: boolean; right: number; x: number; y: number; scale: number; mode: string }

const TICKS = Array.from({ length: 101 }, (_, i) => i)
const DIGITS = Array.from({ length: 10 }, (_, i) => i)

// Whether the page is dark under a point: the first solid background found there,
// looking past the ruler and its titles.
function isDarkAt(x: number, y: number) {
  for (const el of document.elementsFromPoint(x, y)) {
    if (el.closest('.ru-titles, .ruler, .ru-hold')) continue
    const css = getComputedStyle(el)
    // A gradient counts by the average of its colours.
    const paint = /rgb/.test(css.backgroundImage) ? css.backgroundImage : css.backgroundColor
    const lums = [...paint.matchAll(/rgba?\(([^)]+)\)/g)]
      .map((c) => c[1].split(/[\s,/]+/).filter(Boolean).map(Number))
      .filter(([, , , a = 1]) => a >= 0.5)
      .map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b)
    if (!lums.length) continue
    return lums.reduce((t, l) => t + l, 0) / lums.length < 128
  }
  return false
}

// Each digit is a column of 0–9 that slides to show the current value, like an odometer.
const Odometer = memo(function Odometer({ value }: { value: number }) {
  const text = String(value).padStart(3, '0')
  return (
    <span className="ru-digits" aria-hidden="true">
      {[...text].map((d, i) => (
        <span className="ru-col" key={i}>
          <span style={{ transform: `translateY(${-Number(d)}em)` }}>
            {DIGITS.map((n) => (
              <i key={n}>{n}</i>
            ))}
          </span>
        </span>
      ))}
      <span className="ru-pct">%</span>
    </span>
  )
})

// The ticks never change, so they are created once.
const ticks = TICKS.map((i) => (
  <span key={i} className={i % 5 ? 'ru-tick' : 'ru-tick ru-major'} style={{ top: `${i}%` }}>
    {i % 5 === 0 && <b>{i}</b>}
  </span>
))

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

type TitleProps = Place & {
  id: string
  label: string
  word: Word
  current: boolean
  flying: boolean
  dark: boolean
  enter: () => void
  leave: () => void
}

// One section title. Memoised on plain values, so while the page scrolls only a title that
// is riding along in the ruler renders again.
const Title = memo(function Title({ id, label, word, up, right, x, y, scale, mode, current, flying, dark, enter, leave }: TitleProps) {
  const long = word.width * scale
  const thick = BIG * scale
  const left = right - long
  // The clickable area around the title.
  const hit = up
    ? { x: x - thick / 2 - 3, y: y - 3, w: thick + 6, h: long + 6 }
    : { x: left - 4, y: y - thick / 2 - 3, w: long + 8, h: thick + 6 }
  const last = word.glyphs.length - 1
  return (
    <div className={`ru-word is-${mode}${flying ? ' is-moving' : ''}`}>
      <button
        className="ru-hit"
        aria-label={`Jump to ${label}`}
        aria-current={current ? 'true' : undefined}
        style={{ transform: `translate3d(${hit.x}px, ${hit.y}px, 0)`, width: hit.w, height: hit.h }}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onClick={() => go(id)}
      />
      {word.glyphs.map((g, k) => {
        const along = (g.x + g.w / 2) * scale
        const gx = up ? x : left + along
        const gy = up ? y + long - along : y
        return (
          <span
            key={k}
            aria-hidden="true"
            className={`ru-glyph${dark ? ' dark' : ''}`}
            style={{
              transform: `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${up ? -90 : 0}deg) scale(${scale.toFixed(4)})`,
              transitionDelay: flying ? `${(last - k) * STAGGER}ms` : undefined,
            }}
          >
            {g.ch}
          </span>
        )
      })}
    </div>
  )
})

export default function ScrollRuler() {
  const track = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLDivElement>(null)
  const [doc, setDoc] = useState(0)
  const [view, setView] = useState({ w: 0, h: 0 })
  const [marks, setMarks] = useState<Mark[]>([])
  const [words, setWords] = useState<Record<string, Word>>({})
  const [scroll, setScroll] = useState(0)
  const [active, setActive] = useState(0)
  const [over, setOver] = useState(false)
  const [tween, setTween] = useState(false)
  const [cursor, setCursor] = useState<number | null>(null)
  const [dark, setDark] = useState<boolean[]>([])
  const overRef = useRef(false)
  const timer = useRef(0)

  // Room for the ruler: the page content moves left by its width.
  useEffect(() => {
    document.documentElement.classList.add('has-ruler')
    return () => document.documentElement.classList.remove('has-ruler')
  }, [])

  // Measure the page and where each section starts. Layouts load lazily and grow as
  // images arrive, so measure again whenever the body changes size.
  useEffect(() => {
    const measure = () => {
      setDoc(document.documentElement.scrollHeight)
      setView({ w: document.documentElement.clientWidth, h: window.innerHeight })
      setMarks(
        [...document.querySelectorAll<HTMLElement>('main section[id]')]
          .filter((s) => LABELS[s.id])
          .map((s) => ({ id: s.id, label: LABELS[s.id], top: s.getBoundingClientRect().top + window.scrollY })),
      )
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  // Where each letter sits inside its title, read from a hidden copy set at BIG.
  const labelKey = marks.map((m) => m.label).join('|')
  useLayoutEffect(() => {
    const read = () => {
      const box = measureRef.current
      if (!box) return
      const next: Record<string, Word> = {}
      box.querySelectorAll<HTMLElement>('[data-word]').forEach((w) => {
        const left = w.getBoundingClientRect().left
        next[w.dataset.word!] = {
          width: w.getBoundingClientRect().width,
          glyphs: [...w.children].map((c) => {
            const r = c.getBoundingClientRect()
            return { ch: c.textContent ?? '', x: r.left - left, w: r.width }
          }),
        }
      })
      setWords(next)
    }
    read()
    document.fonts?.ready.then(read)
  }, [labelKey])

  // On scroll: move the ruler with the page and place the marker. In the overview the
  // ruler holds still and shows the whole page.
  useEffect(() => {
    let y = 0
    let vh = 0
    return onScrollFrame({
      read() {
        y = window.scrollY
        vh = window.innerHeight
      },
      write() {
        const full = Math.max(1, doc)
        const p = Math.min(1, Math.max(0, y / Math.max(1, full - vh)))
        if (track.current) track.current.style.transform = `translate3d(0, ${overRef.current ? 0 : -y}px, 0)`
        if (marker.current) {
          const at = overRef.current ? (y / full) * vh : p * vh
          marker.current.style.transform = `translate3d(0, ${at.toFixed(1)}px, 0)`
        }
        setScroll(y)
        const probe = y + vh * LEAD
        let i = 0
        for (let k = 0; k < marks.length; k++) if (marks[k].top <= probe) i = k
        setActive(i)
      },
    })
  }, [marks, over, doc])

  // Hovering the ruler, the titles or the space between them keeps the overview open.
  // A short wait on the way in and out stops it flickering as the pointer crosses.
  const setMode = useCallback((on: boolean) => {
    if (overRef.current === on) return
    overRef.current = on
    setOver(on)
    setTween(true)
    window.setTimeout(() => setTween(false), 650)
    if (!on) setCursor(null)
  }, [])
  const enter = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMode(true), overRef.current ? 0 : 120)
  }, [setMode])
  const leave = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMode(false), 140)
  }, [setMode])
  useEffect(() => () => clearTimeout(timer.current), [])

  const vh = view.h
  const full = Math.max(1, doc)
  const max = Math.max(1, full - vh)
  const pct = Math.round(Math.min(1, Math.max(0, scroll / max)) * 100)

  // Click a point on the overview ruler: that part of the page comes to the middle of the screen.
  const scrub = (clientY: number) => {
    window.scrollTo({ top: (clientY / vh) * full - vh / 2, behavior: 'smooth' })
  }

  // Where each title goes.
  //   Passed sections: small, stacked at the top right.
  //   The current section: large, under them.
  //   A section on screen but not yet current: standing up in the ruler, just below where it
  //   starts, so it rides up and down with the page.
  //   Sections still to come: small, in the list at the bottom right, each in its own slot.
  //   The overview (hover): every title beside its section's place on the ruler, nudged
  //   apart where two sections are close together.
  const right = view.w - RULER - GAP
  const n = marks.length
  const places: Place[] = []
  if (over) {
    let prev = -Infinity
    marks.forEach((m) => {
      const y = Math.min(vh - 14, Math.max(16, Math.max((m.top / full) * vh, prev + ROW - 2)))
      places.push({ up: false, right, x: 0, y, scale: SMALL, mode: 'over' })
      prev = y
    })
  } else {
    marks.forEach((m, i) => {
      const onScreen = m.top - scroll
      if (i < active) places.push({ up: false, right, x: 0, y: PAST + i * ROW, scale: SMALL, mode: 'past' })
      else if (i === active) places.push({ up: false, right, x: 0, y: PAST + DROP + i * ROW, scale: 1, mode: 'now' })
      else if (onScreen < vh) places.push({ up: true, right, x: view.w - RULER / 2, y: onScreen + BELOW, scale: UPRIGHT, mode: 'up' })
      else places.push({ up: false, right, x: 0, y: vh - 28 - (n - 1 - i) * ROW, scale: SMALL, mode: 'next' })
    })
  }

  // A title that changes place flies there letter by letter. While it rides with the page
  // it follows the scroll exactly, so the letters only ease while they change place.
  const modes = places.map((p) => p.mode).join(',')
  const [prevModes, setPrevModes] = useState(modes)
  const [moving, setMoving] = useState<number[]>([])
  const [flights, setFlights] = useState(0)
  if (modes !== prevModes) {
    const was = prevModes.split(',')
    const changed = places.flatMap((p, i) => (was[i] !== undefined && was[i] !== p.mode ? [i] : []))
    setPrevModes(modes)
    setMoving([...new Set([...moving, ...changed])])
    setFlights(flights + 1)
  }
  // Once the last flight has landed, titles follow the scroll exactly again.
  useEffect(() => {
    if (!flights) return
    const t = window.setTimeout(() => setMoving([]), 700 + STAGGER * 14)
    return () => clearTimeout(t)
  }, [flights])

  // Light letters over dark sections, dark letters over light ones. A title in the ruler
  // always sits on the ruler's own background.
  // Looking under a title makes the browser hit-test the page, so it happens a few times a
  // second, from a timer between frames, rather than on every scroll frame.
  const ys = places.map((p) => (p.up ? 'u' : Math.round(p.y))).join(',')
  const look = useRef({ ys, right })
  const lookTimer = useRef(0)
  useEffect(() => {
    look.current = { ys, right }
    if (!ys || lookTimer.current) return
    lookTimer.current = window.setTimeout(() => {
      lookTimer.current = 0
      const at = look.current
      const next = at.ys.split(',').map((y) => y !== 'u' && isDarkAt(at.right - 20, Number(y)))
      setDark((was) => (was.length === next.length && was.every((d, i) => d === next[i]) ? was : next))
    }, 120)
  }, [ys, scroll, right])
  useEffect(
    () => () => {
      clearTimeout(lookTimer.current)
      lookTimer.current = 0
    },
    [],
  )

  return (
    <>
      <aside
        className={`ruler${over ? ' is-over' : ''}${tween ? ' is-tween' : ''}`}
        aria-hidden="true"
        onPointerEnter={enter}
        onPointerLeave={leave}
        onPointerMove={(e) => over && setCursor(e.clientY)}
        onClick={(e) => over && scrub(e.clientY)}
      >
        <div className="ru-track" ref={track} style={{ height: over ? vh : doc }}>
          {ticks}
        </div>

        {/* The part of the page on screen, shown in the overview. */}
        <span className="ru-window" style={{ transform: `translate3d(0, ${over ? ((scroll / full) * vh).toFixed(1) : 0}px, 0)`, height: (vh / full) * vh }} />

        <div className="ru-marker" ref={marker}>
          <span className="ru-line" />
          <Odometer value={pct} />
        </div>

        {cursor !== null && (
          <span className="ru-cursor" style={{ transform: `translate3d(0, ${cursor}px, 0)` }}>
            <b>{Math.round((cursor / vh) * 100)}</b>
          </span>
        )}
      </aside>

      {/* Keeps the overview open while the pointer moves from the ruler to the titles. */}
      <div className={`ru-hold${over ? ' on' : ''}`} onPointerEnter={enter} onPointerLeave={leave} />

      <nav className={`ru-titles${over ? ' is-over' : ''}`} aria-label="Page sections">
        {marks.map((m, i) => {
          const word = words[m.label]
          const at = places[i]
          if (!word || !at) return null
          return (
            <Title
              key={m.id}
              id={m.id}
              label={m.label}
              word={word}
              {...at}
              current={i === active}
              flying={moving.includes(i)}
              dark={dark[i] ?? false}
              enter={enter}
              leave={leave}
            />
          )
        })}
      </nav>

      {/* A hidden copy of every title, to measure where its letters fall. */}
      <div className="ru-measure" ref={measureRef} aria-hidden="true">
        {marks.map((m) => (
          <span key={m.id} data-word={m.label}>
            {[...m.label].map((ch, k) => (
              <span key={k}>{ch}</span>
            ))}
          </span>
        ))}
      </div>
    </>
  )
}
