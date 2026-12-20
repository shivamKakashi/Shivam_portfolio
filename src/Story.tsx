// Layout 2: one long scroll story. A framed 3D canyon, a tangle that straightens out,
// my approach, a pinned run through my work, open-source projects on a sideways track,
// the short version of my CV, and a closing call to action.
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { awards, education, experience, featured, openSource, profile, skills } from './data'
import type { Theme } from './themes'
import type { SceneHandle } from './scene'
import { Arrow, GitHubIcon, Header, Mark, Reveal, type HeaderProps } from './shared'
import { heroTextShown, useInView, useScrollProgress } from './hooks'
import { Browser } from './screens'
import './story.css'
import Showcase from './Showcase'

const nav = [
  { id: 'why', label: 'Why me' },
  { id: 'work', label: 'Work' },
  { id: 'open', label: 'Open source' },
  { id: 'know', label: 'Good to know' },
]

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (t: number) => t * t * (3 - 2 * t)
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- Hero: a framed canyon ---------- */

function Hero({ theme }: { theme: Theme }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<SceneHandle | null>(null)
  const themeRef = useRef(theme)

  useEffect(() => {
    let cancelled = false
    const hero = canvas.current?.parentElement
    if (!hero) return
    const load = async () => {
      await heroTextShown(hero)
      if (cancelled) return
      const { mountScene } = await import('./scene')
      if (!cancelled && canvas.current) sceneRef.current = mountScene(canvas.current, themeRef.current.deepScene, 'canyon')
    }
    void load()
    return () => {
      cancelled = true
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    themeRef.current = theme
    sceneRef.current?.setPalette(theme.deepScene)
  }, [theme])

  return (
    <section className="s-hero frame" id="top">
      <canvas ref={canvas} className="s-hero-canvas" aria-hidden="true" />
      <svg className="s-hero-dome" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {[300, 400, 520, 660].map((r) => (
          <circle key={r} cx="500" cy="600" r={r} />
        ))}
      </svg>
      <div className="s-hero-shade" aria-hidden="true" />
      <div className="s-hero-copy">
        <p className="s-hero-kicker fade">
          <strong>{profile.name}</strong>
          <span className="sep" />
          <span>{profile.role}</span>
          <span className="sep" />
          <span>{profile.location}</span>
        </p>
        <Reveal as="h1" className="s-hero-title" lines={['Building software', 'that feels simple.']} />
      </div>
      <a className="s-hero-scroll fade" href="#why">
        Scroll <i />
      </a>
    </section>
  )
}

/* ---------- Why: a tangle that straightens into one line ---------- */

const knots: [string, number, number, number][] = [
  ['Prop drilling', 15, 20, -8],
  ['N+1 queries', 35, 12, 3],
  ['CORS error', 57, 22, -4],
  ['Merge conflict', 78, 14, 6],
  ['Flaky tests', 88, 33, -9],
  ['14 open PRs', 10, 42, -6],
  ['Works on my machine', 16, 72, 5],
  ['Race condition', 34, 84, -5],
  ['Stale cache', 54, 74, 7],
  ['Missing index', 74, 85, -3],
  ['undefined is not a function', 84, 66, 4],
  ['Env vars?', 92, 50, 8],
]

// Each wave is a jagged line across the panel; flattening them all gives one straight line.
const waves = Array.from({ length: 13 }, (_, i) => ({
  amp: 90 + ((i * 53) % 170),
  f1: 0.004 + (i % 5) * 0.0014,
  f2: 0.011 + (i % 3) * 0.0031,
  ph: i * 1.73,
}))

function Tangle() {
  const paths = useRef<(SVGPathElement | null)[]>([])
  const draw = (k: number) => {
    const a = 1 - smooth(k)
    waves.forEach((w, i) => {
      let d = ''
      for (let x = 0; x <= 1200; x += 40) {
        const y = 300 + a * w.amp * (0.7 * Math.sin(x * w.f1 + w.ph) + 0.3 * Math.sin(x * w.f2 + w.ph * 1.3))
        d += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`
      }
      paths.current[i]?.setAttribute('d', d)
    })
  }
  const ref = useScrollProgress<HTMLElement>((p, el) => {
    const k = clamp01((p - 0.1) / 0.55)
    el.style.setProperty('--k', k.toFixed(3))
    el.classList.toggle('straight', k > 0.7)
    draw(k)
  })

  return (
    <section id="why" className="s-tangle" ref={ref}>
      <div className="s-tangle-sticky">
        <div className="s-tangle-card">
          <svg className="s-waves" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true">
            {waves.map((_, i) => (
              <path key={i} ref={(el) => void (paths.current[i] = el)} />
            ))}
          </svg>
          <ul className="s-knots" aria-hidden="true">
            {knots.map(([t, x, y, r], i) => (
              <li key={t} style={{ '--x': x, '--y': y, '--r': `${r}deg`, '--i': i } as CSSProperties}>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <h2 className="s-tangle-a">Software got complicated.</h2>
          <div className="s-tangle-b">
            <h2>Yours doesn’t have to be.</h2>
            <nav className="s-tangle-links">
              <a href="#approach">How I work</a>
              <a href="#work">What I’ve built</a>
              <a href="#know">Where I’ve worked</a>
            </nav>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Approach: three ideas, each with a small demo ---------- */

function ShortWay() {
  const [straight, setStraight] = useState(false)
  const target = useRef(0)
  const box = useRef<HTMLDivElement>(null)
  const line = useRef<SVGPolylineElement>(null)
  const dot = useRef<SVGCircleElement>(null)
  const end = useRef<SVGCircleElement>(null)

  useEffect(() => {
    target.current = straight ? 1 : 0
  }, [straight])

  useEffect(() => {
    const xs = [24, 74, 124, 174, 224, 274]
    const zig = [24, 98, 24, 98, 24, 98]
    let m = 0
    let s = 0
    let raf = 0
    let last = performance.now()
    let visible = false
    const draw = (dt: number) => {
      m += (target.current - m) * Math.min(1, dt * 5)
      const pts = xs.map((x, i) => [x, zig[i] + (61 - zig[i]) * m] as const)
      line.current?.setAttribute('points', pts.map((p) => p.join(',')).join(' '))
      end.current?.setAttribute('cx', `${pts[5][0]}`)
      end.current?.setAttribute('cy', `${pts[5][1]}`)
      const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
      const total = lens.reduce((a, b) => a + b, 0)
      s = (s + (dt * 110) / total) % 1
      let at = s * total
      let i = 0
      while (i < lens.length - 1 && at > lens[i]) at -= lens[i++]
      const t = at / lens[i]
      dot.current?.setAttribute('cx', `${pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t}`)
      dot.current?.setAttribute('cy', `${pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t}`)
    }
    const frame = (now: number) => {
      draw(Math.min(0.05, (now - last) / 1000))
      last = now
      if (visible) raf = requestAnimationFrame(frame)
    }
    draw(0)
    if (reduceMotion()) return
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    })
    if (box.current) io.observe(box.current)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  // With reduced motion there is no animation loop, so jump straight to the end state.
  useEffect(() => {
    if (!reduceMotion()) return
    const y = straight ? 61 : null
    const xs = [24, 74, 124, 174, 224, 274]
    const zig = [24, 98, 24, 98, 24, 98]
    line.current?.setAttribute('points', xs.map((x, i) => `${x},${y ?? zig[i]}`).join(' '))
  }, [straight])

  return (
    <div className="s-demo" ref={box}>
      <svg viewBox="0 0 300 122" aria-hidden="true">
        <polyline ref={line} className="s-zig" />
        <circle ref={end} className="s-ring" r="7" />
        <circle ref={dot} className="s-dot" r="6" />
      </svg>
      <button className="s-chipbtn" onClick={() => setStraight(!straight)} aria-pressed={straight}>
        {straight ? 'Take the long way' : 'Take the short way'}
      </button>
    </div>
  )
}

// Six triangles that come together into a hexagon.
const shards = Array.from({ length: 6 }, (_, i) => {
  const v = (k: number) => {
    const a = (Math.PI / 3) * k - Math.PI / 2
    return `${(150 + 46 * Math.cos(a)).toFixed(1)},${(61 + 46 * Math.sin(a)).toFixed(1)}`
  }
  const scatter = [
    [-92, -26, -50],
    [74, -30, 70],
    [96, 22, -110],
    [36, 40, 160],
    [-70, 36, 130],
    [-112, 8, -170],
  ][i]
  return { points: `150,61 ${v(i)} ${v(i + 1)}`, tx: scatter[0], ty: scatter[1], tr: scatter[2] }
})

function Assemble() {
  const [together, setTogether] = useState(false)
  return (
    <div className={`s-demo ${together ? 'together' : ''}`}>
      <svg viewBox="0 0 300 122" aria-hidden="true">
        {shards.map((s, i) => (
          <polygon
            key={i}
            className={`s-shard f-${['deep', 'deep2', 'deep3', 'deep', 'deep2', 'deep3'][i]}`}
            points={s.points}
            style={{ '--tx': `${s.tx}px`, '--ty': `${s.ty}px`, '--tr': `${s.tr}deg` } as CSSProperties}
          />
        ))}
      </svg>
      <button className="s-chipbtn" onClick={() => setTogether(!together)} aria-pressed={together}>
        {together ? 'Pull it apart' : 'Bring it together'}
      </button>
    </div>
  )
}

function Split() {
  const [v, setV] = useState(70)
  return (
    <div className="s-demo">
      <div className="s-split">
        <div className="a" style={{ flexGrow: v }}>
          <strong>{v}%</strong>
          <span>New features</span>
        </div>
        <div className="b" style={{ flexGrow: 100 - v }}>
          <strong>{100 - v}%</strong>
          <span>Clean-up</span>
        </div>
      </div>
      <label className="s-range">
        <span>Sample sprint split</span>
        <input type="range" min={20} max={85} value={v} onChange={(e) => setV(Number(e.target.value))} />
      </label>
    </div>
  )
}

function Approach() {
  const rows: { title: string; body: string; demo: ReactNode }[] = [
    {
      title: 'Fewer moving parts',
      body: 'If a feature needs five services, it probably needs one. Simple systems are quicker to build and easier to change.',
      demo: <ShortWay />,
    },
    {
      title: 'One clear model',
      body: 'The database, the API and the interface agree on the same shapes, so bugs have fewer places to hide.',
      demo: <Assemble />,
    },
    {
      title: 'Room to change your mind',
      body: 'Plans shift, and that is normal. Code that is split well bends with them instead of making you start over.',
      demo: <Split />,
    },
  ]
  return (
    <section className="s-approach" id="approach">
      <div className="s-approach-head">
        <p className="s-eyebrow fade">My approach</p>
        <Reveal className="display s-display" lines={['Less friction.', 'More shipped.']} />
      </div>
      <div className="s-rows">
        {rows.map((r) => (
          <div className="s-row fade" key={r.title}>
            <div>
              <h3>{r.title}</h3>
              <p>{r.body}</p>
            </div>
            {r.demo}
          </div>
        ))}
      </div>
    </section>
  )
}

/* ---------- Work: a pinned panel whose screen changes as you scroll ---------- */

function WorkTrack() {
  const [step, setStep] = useState(0)
  const n = featured.length
  const ref = useScrollProgress<HTMLElement>((p) => setStep(Math.min(n - 1, Math.floor(p * n))))
  const hex = (r: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i
      return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`
    }).join(' ')

  return (
    <section id="work" className="s-work" ref={ref}>
      <div className="s-work-sticky">
        <div className="s-work-card">
          <svg className="s-hex" viewBox="-600 -340 1200 680" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <g>
              {[200, 300, 420, 560].map((r) => (
                <polygon key={r} points={hex(r)} />
              ))}
            </g>
          </svg>
          <Reveal className="display s-work-title" lines={['The work,', 'up close.']} />

          <div className="s-stage">
            <Browser className="s-device" step={step} />
          </div>

          {featured.map((p, i) => (
            <div key={p.title} className={`s-caption ${i % 2 ? 'left' : 'right'} ${i === step ? 'on' : ''}`} aria-hidden={i !== step}>
              <p className="s-caption-note">{p.note}</p>
              <h3>{p.title}</h3>
              <p>{p.tagline}</p>
              <ul>
                {p.stack.slice(0, 4).map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}

          <div className="s-work-foot">
            <span>Built at HI Labs and Nineleaps. Screens are illustrative.</span>
            <span className="s-steps">
              {featured.map((p, i) => (
                <i key={p.title} className={i === step ? 'on' : ''} />
              ))}
              <b>
                0{step + 1} / 0{n}
              </b>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Open source: cards on a sideways track ---------- */

/** A hexagonal column seen from slightly above. */
function Prism({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const rx = w / 2
  const ry = w / 4
  return (
    <g>
      <polygon className="f-side" points={`${x - rx},${y} ${x - rx},${y + h} ${x - rx / 2},${y + ry + h} ${x + rx / 2},${y + ry + h} ${x + rx},${y + h} ${x + rx},${y}`} />
      <polygon className="f-side2" points={`${x},${y + ry} ${x},${y + ry + h} ${x + rx / 2},${y + ry + h} ${x + rx},${y + h} ${x + rx},${y}`} />
      <polygon className="f-top" points={`${x - rx},${y} ${x - rx / 2},${y - ry} ${x + rx / 2},${y - ry} ${x + rx},${y} ${x + rx / 2},${y + ry} ${x - rx / 2},${y + ry}`} />
    </g>
  )
}

const columnsLeft = [
  [18, 196, 34, 70],
  [46, 214, 34, 50],
  [12, 232, 34, 40],
  [74, 232, 30, 40],
]
const columnsRight = [
  [382, 190, 34, 80],
  [352, 210, 34, 60],
  [388, 228, 34, 40],
  [324, 232, 30, 40],
]

// Which illustration (below, in order) belongs to which project.
const artFor: Record<string, number> = {
  JobTrail: 0,
  SplitWatt: 1,
  Kagedex: 2,
  ChatMasti: 3,
  TravelGuru: 4,
  TestBench: 5,
}

function Art({ kind }: { kind: number }) {
  const id = useId().replace(/:/g, '')
  const motif: ReactNode[] = [
    // JobTrail: a trail with milestone flags.
    <g key="trail">
      <path className="s-trail" d="M200 262 C150 236 262 218 206 192 S160 158 230 140 S300 118 268 100" />
      {[
        [206, 192],
        [230, 140],
        [268, 100],
      ].map(([x, y], i) => (
        <g key={i} className="s-float" style={{ '--d': `${i * -1.4}s` } as CSSProperties}>
          <line className="s-pole" x1={x} y1={y} x2={x} y2={y - 30} />
          <polygon className={i === 2 ? 'f-acc' : 'f-deep'} points={`${x},${y - 30} ${x + 20},${y - 24} ${x},${y - 18}`} />
        </g>
      ))}
    </g>,
    // Electricity bill splitter: a bolt over a bill torn in two.
    <g key="bill">
      <g className="s-float">
        <rect className="f-card" x="150" y="96" width="50" height="70" rx="4" transform="rotate(-8 175 131)" />
        <rect className="f-card" x="206" y="98" width="50" height="70" rx="4" transform="rotate(7 231 133)" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <rect className="f-h2" x="160" y={110 + i * 12} width="30" height="4" rx="2" transform="rotate(-8 175 131)" />
            <rect className="f-h2" x="216" y={112 + i * 12} width="30" height="4" rx="2" transform="rotate(7 231 133)" />
          </g>
        ))}
      </g>
      <polygon className="f-acc s-float s-bolt" points="214,36 178,98 202,98 186,150 236,78 210,78 228,36" style={{ '--d': '-2s' } as CSSProperties} />
    </g>,
    // Kagedex: an open manga volume with a shuriken floating above it.
    <g key="manga">
      <g className="s-float">
        <rect className="f-card" x="118" y="78" width="88" height="104" rx="4" transform="rotate(-6 206 130)" />
        <rect className="f-card" x="206" y="78" width="88" height="104" rx="4" transform="rotate(6 206 130)" />
        <g transform="rotate(-6 206 130)">
          <rect className="f-deep3" x="126" y="86" width="72" height="40" rx="2" />
          <rect className="f-h2" x="126" y="132" width="34" height="42" rx="2" />
          <rect className="f-deep2" x="164" y="132" width="34" height="42" rx="2" />
        </g>
        <g transform="rotate(6 206 130)">
          <rect className="f-h2" x="214" y="86" width="34" height="56" rx="2" />
          <rect className="f-deep" x="252" y="86" width="34" height="56" rx="2" />
          <rect className="f-deep3" x="214" y="148" width="72" height="26" rx="2" />
        </g>
      </g>
      <g className="s-float" style={{ '--d': '-2s' } as CSSProperties}>
        <polygon className="f-acc" points="300,26 307,50 330,56 307,62 300,86 293,62 270,56 293,50" />
        <circle className="f-paper" cx="300" cy="56" r="5" />
      </g>
    </g>,
    // ChatMasti: speech bubbles.
    <g key="chat">
      <g className="s-float">
        <path className="f-deep" d="M128 70 h96 a14 14 0 0 1 14 14 v28 a14 14 0 0 1 -14 14 h-62 l-18 16 v-16 h-16 a14 14 0 0 1 -14 -14 v-28 a14 14 0 0 1 14 -14z" />
        {[0, 1, 2].map((i) => (
          <circle key={i} className="f-paper" cx={160 + i * 16} cy="98" r="4.5" />
        ))}
      </g>
      <g className="s-float" style={{ '--d': '-2.5s' } as CSSProperties}>
        <path className="f-card" d="M196 120 h78 a12 12 0 0 1 12 12 v24 a12 12 0 0 1 -12 12 h-6 v14 l-16 -14 h-56 a12 12 0 0 1 -12 -12 v-24 a12 12 0 0 1 12 -12z" />
        <rect className="f-h2" x="198" y="134" width="64" height="5" rx="2.5" />
        <rect className="f-acc" x="198" y="148" width="40" height="5" rx="2.5" />
      </g>
    </g>,
    // TravelGuru: map pins on a dotted route.
    <g key="travel">
      <path className="s-route" d="M132 168 C170 120 230 190 278 120" />
      {[
        [132, 168, 'f-deep'],
        [278, 120, 'f-acc'],
        [204, 150, 'f-deep2'],
      ].map(([x, y, c], i) => (
        <g key={i} className="s-float" style={{ '--d': `${i * -1.2}s` } as CSSProperties}>
          <path className={c as string} d={`M${x} ${y} c-6 -12 -16 -20 -16 -32 a16 16 0 0 1 32 0 c0 12 -10 20 -16 32z`} />
          <circle className="f-paper" cx={x as number} cy={(y as number) - 32} r="6" />
        </g>
      ))}
    </g>,
    // TestBench: a code editor with passing test results.
    <g key="tests">
      <g className="s-float">
        <rect className="f-deep" x="112" y="58" width="150" height="112" rx="10" />
        {[
          [126, 40],
          [138, 64],
          [138, 50],
          [126, 30],
          [138, 72],
        ].map(([x, w], i) => (
          <rect key={i} className={i === 2 ? 'f-acc' : 'f-deep3'} x={x} y={76 + i * 16} width={w} height="5" rx="2.5" />
        ))}
      </g>
      <g className="s-float" style={{ '--d': '-2s' } as CSSProperties}>
        <rect className="f-card" x="230" y="96" width="92" height="74" rx="8" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <circle className={i === 2 ? 'f-deep3' : 'f-acc'} cx="246" cy={114 + i * 20} r="6" />
            <rect className="f-h2" x="258" y={111 + i * 20} width="50" height="5" rx="2.5" />
          </g>
        ))}
      </g>
    </g>,
  ]
  return (
    <svg viewBox="0 0 400 260" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="st-a" />
          <stop offset="1" className="st-b" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${id})`} />
      <circle className="f-glow" cx="296" cy="64" r="44" />
      <polygon className="f-h1" points="0,170 56,128 112,160 178,108 250,152 322,112 400,146 400,260 0,260" />
      <polygon className="f-h2" points="0,206 74,170 146,198 226,166 306,198 400,176 400,260 0,260" />
      {motif[kind % motif.length]}
      {columnsLeft.map(([x, y, w, h], i) => (
        <Prism key={`l${i}`} x={x} y={y} w={w} h={h} />
      ))}
      {columnsRight.map(([x, y, w, h], i) => (
        <Prism key={`r${i}`} x={x} y={y} w={w} h={h} />
      ))}
    </svg>
  )
}

function OpenTrack() {
  const row = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const n = openSource.length
  // How far the row can slide: measured when sizes change, not on every scroll frame.
  const slide = useRef({ p: 0, max: 0 })
  const place = () => {
    const { p, max } = slide.current
    if (row.current) row.current.style.transform = `translate3d(${(-p * max).toFixed(1)}px, 0, 0)`
  }
  const ref = useScrollProgress<HTMLElement>((p) => {
    slide.current.p = p
    place()
    setActive(Math.min(n - 1, Math.round(p * (n - 1))))
  })
  useEffect(() => {
    const r = row.current
    const el = ref.current
    if (!r || !el) return
    const ro = new ResizeObserver(() => {
      slide.current.max = Math.max(0, r.scrollWidth - el.clientWidth)
      place()
    })
    ro.observe(r)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])

  return (
    <section id="open" className="s-open" ref={ref}>
      <div className="s-open-sticky">
        <div className="s-open-head">
          <Reveal className="display s-display" lines={['Built in the open.']} />
          <a className="pill pill--line fade" href={profile.github} target="_blank" rel="noreferrer">
            <GitHubIcon /> @{profile.githubHandle}
          </a>
        </div>
        <div className="s-open-row" ref={row}>
          {openSource.map((p, i) => (
            <article key={p.title} className={`s-card ${i <= active ? 'on' : ''}`}>
              <a
                className="s-card-art"
                href={p.demo ?? p.code}
                target="_blank"
                rel="noreferrer"
                aria-label={p.demo ? `${p.title} live demo` : `${p.title} on GitHub`}
              >
                <Art kind={artFor[p.title] ?? i} />
              </a>
              <div className="s-rail">
                <i />
              </div>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <div className="s-card-links">
                {p.code && (
                  <a href={p.code} target="_blank" rel="noreferrer">
                    Code <Arrow />
                  </a>
                )}
                {p.demo && (
                  <a href={p.demo} target="_blank" rel="noreferrer">
                    Live demo <Arrow />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Good to know ---------- */

function Know() {
  return (
    <section id="know" className="s-know">
      <div className="s-know-head">
        <p className="s-eyebrow fade">Good to know</p>
        <Reveal className="display s-display" lines={['The short version.']} />
      </div>
      <div className="s-know-grid">
        <div className="fade">
          <h3 className="s-know-label">Experience</h3>
          <ol className="s-timeline">
            {experience.map((j) => (
              <li key={j.company}>
                <span className="s-when">{j.period}</span>
                <strong>{j.role}</strong>
                <span className="s-where">{j.company}</span>
                <p>{j.summary}</p>
              </li>
            ))}
            <li>
              <span className="s-when">{education.year}</span>
              <strong>{education.degree}</strong>
              <span className="s-where">{education.school}</span>
            </li>
          </ol>
        </div>
        <div className="fade" style={{ '--d': '0.1s' } as CSSProperties}>
          <h3 className="s-know-label">Toolkit</h3>
          <dl className="s-skills">
            {skills.map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>{g.items.join(' · ')}</dd>
              </div>
            ))}
          </dl>
          <h3 className="s-know-label">Recognition</h3>
          <ul className="s-awards">
            {awards.map((a) => (
              <li key={a.title}>
                <span>{a.title}</span>
                <span className="muted">
                  {a.from}, {a.year}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ---------- Closing ---------- */

function Close() {
  return (
    <section id="contact" className="frame s-close">
      <svg className="s-close-rings" viewBox="0 0 600 600" aria-hidden="true">
        {[120, 190, 260, 330, 400].map((r) => (
          <circle key={r} cx="300" cy="300" r={r} />
        ))}
      </svg>
      <div className="s-close-inner">
        <Reveal className="display s-close-title" lines={['Let’s build it together.']} />
        <p className="fade">I’m open to full-stack roles and interesting collaborations. Email is the quickest way to reach me.</p>
        <div className="s-close-actions fade">
          <a className="pill s-btn" href={`mailto:${profile.email}`}>
            Email me <Arrow />
          </a>
          <a className="pill s-btn s-btn--ghost" href={profile.github} target="_blank" rel="noreferrer">
            <GitHubIcon /> GitHub
          </a>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer s-footer">
      <div className="footer-top">
        <a href="#top" className="brand brand--lg">
          <Mark /> shivam
        </a>
        <p>Full stack, from database to interface.</p>
        <a className="footer-mail" href={profile.github} target="_blank" rel="noreferrer">
          GitHub <Arrow />
        </a>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {profile.name} · {profile.location}
        </span>
        <nav>
          <a href="#top">Home</a>
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`}>
              {n.label}
            </a>
          ))}
          {profile.linkedin && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          )}
        </nav>
      </div>
    </footer>
  )
}

export default function Story(props: HeaderProps) {
  useInView()
  return (
    <div className="story">
      <Header {...props} links={nav} cta="contact" overDark />
      <main>
        <Hero theme={props.theme} />
        <Tangle />
        <Approach />
        <WorkTrack />
        <OpenTrack />
        <Showcase variant="story" />
        <Know />
        <Close />
      </main>
      <Footer />
    </div>
  )
}
