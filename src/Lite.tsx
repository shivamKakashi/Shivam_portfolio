// Layout 3: Lite. The same design and content with no 3D or canvas rendering.
// Every effect here is a scroll or hover animation that only changes transform or opacity,
// so it stays smooth on slow phones and laptops.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { awards, education, experience, featured, openSource, profile, skills } from './data'
import { Arrow, GitHubIcon, Header, Reveal, type HeaderProps } from './shared'
import { useInView, useScrollProgress } from './hooks'
import { Browser } from './screens'
import { Cta, Faq, Footer } from './Classic'
import './lite.css'
import Showcase from './Showcase'

const nav = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'faq', label: 'Good to know' },
]

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/** Calls back once, the first time the element scrolls into view. */
function useSeen<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, seen] as const
}

/** Writes how far the reading line (65% down the screen) has moved through the element into --fill. */
function useFill<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      el.style.setProperty('--fill', clamp01((window.innerHeight * 0.65 - r.top) / r.height).toFixed(3))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  return ref
}

/* ---------- Hero ---------- */

const hex = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6
    return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`
  }).join(' ')

function Hero() {
  const ref = useRef<HTMLElement>(null)
  const glow = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    let mx = 0
    let my = 0
    // Scroll: the hero shrinks a little and its text drifts up and fades.
    const update = () => {
      frame = 0
      el.style.setProperty('--p', clamp01(window.scrollY / el.offsetHeight).toFixed(3))
      if (glow.current) glow.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    // Pointer: a soft light follows the mouse. Phones and tablets skip this.
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      mx = e.clientX - r.left
      my = e.clientY - r.top
      onScroll()
    }
    const fine = window.matchMedia('(pointer: fine)').matches
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    if (fine) el.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('scroll', onScroll)
      el.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  const now = experience[0]
  return (
    <section className="l-hero frame" id="top" ref={ref}>
      <div className="l-glow" ref={glow} aria-hidden="true" />
      <svg className="l-hex" viewBox="-500 -500 1000 1000" aria-hidden="true">
        {[140, 230, 320, 410, 490].map((r) => (
          <polygon key={r} points={hex(r)} />
        ))}
      </svg>

      <div className="l-hero-inner">
        <p className="l-status fade">
          <i className="live" /> Open to full-stack roles
        </p>
        <Reveal
          as="h1"
          className="display l-hero-title"
          lines={[
            'Hi, I’m Shivam.',
            <span key="b">
              I build the <em>full stack.</em>
            </span>,
          ]}
        />
        <p className="l-hero-sub fade">
          {profile.role} in {profile.location}. React, Node.js, SQL and AI features that people actually use.
        </p>
        <div className="l-hero-actions fade">
          <a className="pill l-btn" href="#work">
            See my work <Arrow />
          </a>
          <a className="pill l-btn l-btn--ghost" href={profile.github} target="_blank" rel="noreferrer">
            <GitHubIcon /> GitHub
          </a>
        </div>
      </div>

      <div className="l-now fade">
        <span className="l-now-label">Currently</span>
        <strong>{now.role}</strong>
        <span>
          {now.company} · {now.period}
        </span>
      </div>
    </section>
  )
}

/* ---------- About: words light up as you scroll ---------- */

function Count({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [ref, seen] = useSeen<HTMLElement>(0.6)
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!seen) return
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900)
      setV(to * (1 - Math.pow(1 - t, 3)))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, to])
  return (
    <strong ref={ref}>
      {v.toFixed(Number.isInteger(to) ? 0 : 1)}
      {suffix}
    </strong>
  )
}

function About() {
  const words = profile.intro.split(' ')
  const ref = useScrollProgress<HTMLElement>()
  const stats = [
    { n: 2.5, suffix: '+', label: 'years of product engineering' },
    { n: experience.length, label: 'companies' },
    { n: openSource.length, label: 'open-source projects' },
    { n: awards.length, label: 'awards' },
  ]
  return (
    <section id="about" className="l-about" ref={ref} style={{ '--n': words.length } as CSSProperties}>
      <div className="l-about-sticky">
        <p className="l-eyebrow">About</p>
        <p className="l-about-text">
          {words.map((w, i) => (
            <span key={i} style={{ '--i': i } as CSSProperties}>
              {w}{' '}
            </span>
          ))}
        </p>
        <div className="l-stats">
          {stats.map((s) => (
            <div key={s.label}>
              <Count to={s.n} suffix={s.suffix} />
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Work: cards that stack as you scroll ---------- */

function WorkCard({ i }: { i: number }) {
  const p = featured[i]
  const [ref, seen] = useSeen<HTMLElement>(0.35)
  // The card's height, so CSS can pin a card taller than the screen by its bottom edge.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => el.style.setProperty('--h', `${el.offsetHeight}px`))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return (
    <article ref={ref} className={`l-card l-tone-${i}`} style={{ '--i': i } as CSSProperties}>
      <div className="l-card-copy">
        <span className="l-card-num">
          0{i + 1} / 0{featured.length}
        </span>
        <p className="l-card-note">{p.note}</p>
        <h3>{p.title}</h3>
        <p>{p.description}</p>
        <ul className="chips">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
      <Browser step={i} active={seen} className="l-browser" />
    </article>
  )
}

function Work() {
  const ref = useScrollProgress<HTMLDivElement>()
  return (
    <section id="work" className="section">
      <div className="section-head">
        <Reveal className="display" lines={['Selected work.']} />
        <p className="fade">Full-stack products I have built at work, from AI chat over documents to large React and Node.js apps.</p>
      </div>
      <div className="l-stack" ref={ref} style={{ '--n': featured.length } as CSSProperties}>
        {featured.map((p, i) => (
          <WorkCard key={p.title} i={i} />
        ))}
      </div>
    </section>
  )
}

/* ---------- Experience: a timeline that fills as you read ---------- */

function Experience() {
  const ref = useFill<HTMLOListElement>()
  return (
    <section id="experience" className="section l-exp">
      <div className="l-exp-head">
        <p className="l-eyebrow fade">Experience</p>
        <Reveal className="display" lines={['Where I’ve', 'worked.']} />
      </div>
      <ol className="l-timeline" ref={ref}>
        {experience.map((j) => (
          <li key={j.company} className="fade">
            <span className="l-when">{j.period}</span>
            <h3>{j.role}</h3>
            <p className="l-where">{j.company}</p>
            <p className="l-summary">{j.summary}</p>
            <ul className="l-points">
              {j.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <ul className="chips">
              {j.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </li>
        ))}
        <li className="fade">
          <span className="l-when">{education.year}</span>
          <h3>{education.degree}</h3>
          <p className="l-where">{education.school}</p>
          <p className="l-summary">
            At Nineleaps: {awards.map((a) => `${a.title} (${a.year})`).join(' and ')}.
          </p>
        </li>
      </ol>
    </section>
  )
}

/* ---------- Toolkit: two rows that slide past each other ---------- */

function Marquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className={`l-marquee ${reverse ? 'rev' : ''}`}>
      <ul className="l-marquee-track">
        {[...items, ...items].map((s, i) => (
          <li key={i} aria-hidden={i >= items.length}>
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Toolkit() {
  const half = Math.ceil(skills.length / 2)
  const rows = [skills.slice(0, half), skills.slice(half)].map((groups) => groups.flatMap((g) => g.items))
  return (
    <section id="toolkit" className="frame frame--gradient l-tools">
      <div className="l-tools-head">
        <p className="eyebrow fade">Toolkit</p>
        <Reveal className="display display--light" lines={['Tools I reach for.']} />
      </div>
      <Marquee items={rows[0]} />
      <Marquee items={rows[1]} reverse />
      <ul className="l-groups fade">
        {skills.map((g) => (
          <li key={g.group}>
            <strong>{g.group}</strong> {g.items.length} tools
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Open source ---------- */

function OpenSource() {
  return (
    <section id="open" className="section">
      <div className="section-head">
        <Reveal className="display" lines={['Built in the open.']} />
        <a className="pill pill--line fade" href={profile.github} target="_blank" rel="noreferrer">
          <GitHubIcon /> @{profile.githubHandle}
        </a>
      </div>
      <div className="l-repos">
        {openSource.map((p, i) => (
          // Rows of one, two, then three: the first project spans the row, the next two share one.
          <div
            key={p.title}
            className={`fade ${i === 0 ? 'l-repo-lead' : i < 3 ? 'l-repo-half' : ''}`}
            style={{ '--d': `${(i === 0 ? 0 : i < 3 ? i - 1 : i - 3) * 0.08}s` } as CSSProperties}
          >
            <article className="l-repo">
              <span className="l-repo-num">0{i + 1}</span>
              <h3>
                <a href={p.code ?? p.demo} target="_blank" rel="noreferrer">
                  {p.title}
                </a>
              </h3>
              <p>{p.description}</p>
              <span className="l-repo-stack">{p.stack.join(' · ')}</span>
              <div className="l-repo-links">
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
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Lite(props: HeaderProps) {
  useInView()
  return (
    <div className="lite">
      <Header {...props} links={nav} cta="contact" overDark />
      <main>
        <Hero />
        <About />
        <Work />
        <Experience />
        <Toolkit />
        <OpenSource />
        <Showcase variant="lite" />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  )
}
