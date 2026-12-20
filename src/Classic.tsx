// Layout 1: the bento layout.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { awards, education, experience, faq, featured, openSource, profile, skills } from './data'
import type { Theme } from './themes'
import type { SceneHandle } from './scene'
import { Arrow, GitHubIcon, Header, Mark, Reveal, type HeaderProps } from './shared'
import { heroTextShown, useInView, useScrollProgress } from './hooks'
import Showcase from './Showcase'

const nav = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'faq', label: 'Good to know' },
]

function Hero({ theme }: { theme: Theme }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<SceneHandle | null>(null)
  const themeRef = useRef(theme)

  useEffect(() => {
    let cancelled = false
    // Load Three.js after the hero text is showing.
    const hero = canvas.current?.parentElement
    if (!hero) return
    const load = async () => {
      await heroTextShown(hero)
      if (cancelled) return
      const { mountScene } = await import('./scene')
      if (!cancelled && canvas.current) sceneRef.current = mountScene(canvas.current, themeRef.current.scene)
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
    sceneRef.current?.setPalette(theme.scene)
  }, [theme])

  return (
    <section className="hero frame" id="top">
      <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />
      <div className="hero-copy">
        <Reveal as="h1" className="display" lines={['Hi, I’m Shivam.', 'I build the full stack.']} />
        <p className="hero-sub fade">
          Full-Stack Developer, from database to interface.
          <br />
          React, Node.js, SQL and AI features that people actually use.
        </p>
        <a className="pill pill--ink fade" href="#work">
          See my work <Arrow />
        </a>
      </div>

      <div className="hero-chip fade">
        <span>{profile.role}</span>
        <span className="sep" />
        <span>{profile.location}</span>
      </div>

      <a className="hero-card fade" href={profile.github} target="_blank" rel="noreferrer">
        <span className="hero-card-top">
          <span>On GitHub</span>
          <Arrow />
        </span>
        <span className="hero-card-num">@{profile.githubHandle}</span>
        <span className="hero-card-foot">
          <span>
            <i className="live" /> {openSource.length} projects to explore
          </span>
        </span>
        <svg viewBox="0 0 200 36" className="spark" aria-hidden="true">
          <path d="M0 28 C20 26 30 30 45 22 S70 8 90 16 115 30 135 18 165 4 200 10" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </a>
    </section>
  )
}

function Strip() {
  const items = ['Interfaces that feel fast', 'APIs and databases that hold up', 'AI that answers from your data']
  return (
    <section className="strip">
      {items.map((t, i) => (
        <div className="strip-item fade" key={t} style={{ '--d': `${i * 0.1}s` } as CSSProperties}>
          <span className="strip-num">0{i + 1}</span>
          <span>{t}</span>
        </div>
      ))}
    </section>
  )
}

function About() {
  const ref = useScrollProgress<HTMLElement>()
  return (
    <section id="about" className="track" ref={ref}>
      <div className="track-sticky frame frame--dark">
        <div className="about-copy">
          <p className="eyebrow fade">01 / About</p>
          <Reveal
            className="display display--light"
            lines={[
              'One developer.',
              <>
                The <em>whole stack.</em>
              </>,
            ]}
          />
          <p className="about-body fade">{profile.intro}</p>
          <ul className="about-facts fade">
            <li>
              <strong>2.5+ yrs</strong> product engineering
            </li>
            <li>
              <strong>{experience.length}</strong> companies
            </li>
            <li>
              <strong>{awards.length}</strong> awards
            </li>
          </ul>
        </div>

        <div className="about-visual" aria-hidden="true">
          <div className="rings">
            <span />
            <span />
            <span />
          </div>
          <div className="code-card code-card--back" />
          <div className="code-card">
            <div className="code-top">
              <span className="brand brand--sm">
                <Mark /> shivam.ts
              </span>
              <span className="dots">
                <i />
                <i />
                <i />
              </span>
            </div>
            <pre>
              <code>
                <b>const</b> shivam = {'{'}
                {'\n'}  role: <s>'Full-Stack Developer'</s>,
                {'\n'}  stack: [<s>'React'</s>, <s>'Node'</s>, <s>'SQL'</s>, <s>'AI'</s>],
                {'\n'}  based: <s>'Lucknow'</s>,
                {'\n'}  now: <s>'Mentoring @ HI Labs'</s>,
                {'\n'}{'}'}
              </code>
            </pre>
          </div>
        </div>
        <p className="track-hint">Scroll to bring it together</p>
      </div>
    </section>
  )
}

function Work() {
  return (
    <section id="work" className="section">
      <div className="section-head">
        <Reveal className="display" lines={['Selected work.']} />
        <p className="fade">Full-stack products I have built at work, from AI chat over documents to large React and Node.js apps.</p>
      </div>
      <div className="work-grid">
        {featured.map((p, i) => (
          <article className={`work-card fade tone-${i}`} key={p.title} style={{ '--d': `${i * 0.08}s` } as CSSProperties}>
            <div className="work-art" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="work-meta">
              <span className="tag">{p.note}</span>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <ul className="chips">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function ExperiencePanel() {
  const [active, setActive] = useState(0)
  const job = experience[active]
  return (
    <div className="panel panel--tall fade">
      <div className="panel-head">
        <span>Experience</span>
        <div className="tabs" role="tablist">
          {experience.map((j, i) => (
            <button key={j.company} role="tab" aria-selected={i === active} className={i === active ? 'on' : ''} onClick={() => setActive(i)}>
              {j.company}
            </button>
          ))}
        </div>
      </div>
      <div className="job" key={job.company}>
        <p className="big">{job.role}</p>
        <p className="muted">{job.period}</p>
        <ul className="ticks">
          {job.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
        <ul className="chips">
          {job.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function SkillsPanel() {
  const [group, setGroup] = useState(0)
  return (
    <div className="panel fade">
      <div className="panel-head">
        <span>Toolkit</span>
        <span className="muted">{skills[group].items.length} tools</span>
      </div>
      <div className="seg">
        {skills.map((s, i) => (
          <button key={s.group} className={i === group ? 'on' : ''} onClick={() => setGroup(i)}>
            {s.group}
          </button>
        ))}
      </div>
      <ul className="chips chips--lg" key={group}>
        {skills[group].items.map((s, i) => (
          <li key={s} style={{ '--d': `${i * 0.04}s` } as CSSProperties}>
            {s}
          </li>
        ))}
      </ul>
    </div>
  )
}

const ragSteps = ['Upload PDF', 'Split into chunks', 'Rank with TF-IDF', 'Ask Gemini', 'Stream the answer']

function RagPanel() {
  const [step, setStep] = useState(-1)
  useEffect(() => {
    if (step < 0 || step >= ragSteps.length) return
    const t = setTimeout(() => setStep((s) => s + 1), 650)
    return () => clearTimeout(t)
  }, [step])
  const done = step >= ragSteps.length
  return (
    <div className="panel panel--dark fade">
      <div className="panel-head">
        <span>How my PDF chatbot works</span>
        <span className={`status ${done ? 'ok' : ''}`}>{done ? 'Answered' : step >= 0 ? 'Running' : 'Ready'}</span>
      </div>
      <ol className="pipeline">
        {ragSteps.map((s, i) => (
          <li key={s} className={i < step || done ? 'done' : i === step ? 'now' : ''}>
            <i />
            {s}
          </li>
        ))}
      </ol>
      <button className="pill pill--mint" onClick={() => setStep(0)} disabled={step >= 0 && !done}>
        {done ? 'Run again' : 'Run the pipeline'}
      </button>
    </div>
  )
}

function ReposPanel() {
  const [all, setAll] = useState(false)
  const shown = all ? openSource : openSource.slice(0, 3)
  return (
    <div className="panel panel--wide panel--soft fade">
      <div className="panel-head">
        <span>On GitHub</span>
        <button className="pill pill--small" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${openSource.length}`}
        </button>
      </div>
      <ul className="repos">
        {shown.map((r) => (
          <li key={r.title}>
            <a href={r.code ?? r.demo} target="_blank" rel="noreferrer">
              <span className="repo-name">
                {r.title} <Arrow />
              </span>
              <span className="repo-desc">{r.description}</span>
              <span className="repo-stack">{r.stack.slice(0, 3).join(' · ')}</span>
            </a>
            {r.code && r.demo && (
              <a className="repo-demo" href={r.demo} target="_blank" rel="noreferrer">
                Live demo
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Bento() {
  return (
    <section className="section" id="toolkit">
      <div className="section-head">
        <Reveal className="display" lines={['Everything in its place.']} />
        <p className="fade">My experience, tools and code, laid out so you can explore. These panels work, so give them a try.</p>
      </div>
      <div className="bento">
        <ExperiencePanel />
        <SkillsPanel />
        <RagPanel />
        <ReposPanel />
      </div>
    </section>
  )
}

function Statement() {
  return (
    <section className="frame frame--gradient statement">
      <div className="statement-rings" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <p className="eyebrow fade">How I work</p>
      <Reveal
        className="display display--xl display--light"
        lines={[
          'Clean code ships.',
          <>
            Good products <em>last.</em>
          </>,
        ]}
      />
      <div className="statement-cols">
        {['Readable components and clear APIs.', 'Performance you can feel.', 'Docs and tests the next person will thank you for.'].map((t, i) => (
          <p className="fade" key={t} style={{ '--d': `${i * 0.1}s` } as CSSProperties}>
            {t}
          </p>
        ))}
      </div>
    </section>
  )
}

export function Faq() {
  return (
    <section id="faq" className="section faq">
      <Reveal className="display" lines={['Good questions.', <span key="a" className="muted-ink">Straight answers.</span>]} />
      <div className="faq-list fade">
        {faq.map((f, i) => (
          <details key={f.q} open={i === 0}>
            <summary>
              {f.q}
              <span className="plus" aria-hidden="true" />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function Cta() {
  return (
    <section id="contact" className="frame frame--mint cta">
      <div>
        <p className="eyebrow eyebrow--ink fade">Open to new roles</p>
        <Reveal className="display" lines={['Let’s build', 'what’s next.']} />
      </div>
      <div className="cta-actions fade">
        <a className="pill pill--ink pill--lg" href={`mailto:${profile.email}`}>
          Email me <Arrow />
        </a>
        <a className="pill pill--line pill--lg" href={profile.github} target="_blank" rel="noreferrer">
          <GitHubIcon /> GitHub
        </a>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <a href="#top" className="brand brand--lg">
          <Mark /> shivam
        </a>
        <p>{profile.role}</p>
        <a className="footer-mail" href={`mailto:${profile.email}`}>
          {profile.email} <Arrow />
        </a>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {profile.name} · {education.degree}, {education.year}
        </span>
        <nav>
          <a href="#top">Home</a>
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`}>
              {n.label}
            </a>
          ))}
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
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

export default function Classic(props: HeaderProps) {
  useInView()
  return (
    <>
      <Header {...props} links={nav} cta="contact" />
      <main>
        <Hero theme={props.theme} />
        <Strip />
        <About />
        <Work />
        <Bento />
        <Showcase variant="classic" />
        <Statement />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </>
  )
}
