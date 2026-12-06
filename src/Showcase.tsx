// "See them running": screenshots of my apps in a browser window, with the live app
// loaded into the same window on request. Shared by all three layouts.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { showcase } from './data'
import { Arrow, Reveal } from './shared'
import './screens.css'
import './showcase.css'

const shot = (src: string) => `${import.meta.env.BASE_URL}showcase/${src}`
const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
const isLive = (d: (typeof showcase)[number]) => Boolean(d.url)

// The live app renders at a 1080p laptop's width, then shrinks to fit the window.
const DESKTOP = 1920

// Keeps --zoom on the element equal to its width / 1920.
function useZoom<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => el.style.setProperty('--zoom', String(e.contentRect.width / DESKTOP)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return ref
}

export default function Showcase({ variant }: { variant: 'classic' | 'story' | 'lite' }) {
  const [active, setActive] = useState(0)
  const [frame, setFrame] = useState(0)
  const [live, setLive] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const app = showcase[active]
  const view = useZoom<HTMLDivElement>()

  const pick = (i: number) => {
    setActive(i)
    setFrame(0)
    setLive(false)
    setLoaded(false)
  }

  return (
    <section id="running" className="section sc">
      <div className="section-head">
        <div>
          {variant === 'story' && <p className="s-eyebrow fade">Live</p>}
          <Reveal className={variant === 'story' ? 'display s-display' : 'display'} lines={['See them running.']} />
        </div>
        <p className="fade">Screens from my apps. The live ones also run right here: pick one and press Run it here.</p>
      </div>

      <div className="sc-body fade">
        <div className="sc-list" role="tablist" aria-label="Live apps">
          {showcase.map((d, i) => (
            <button
              key={d.title}
              role="tab"
              id={`sc-tab-${i}`}
              aria-selected={i === active}
              aria-controls="sc-panel"
              className="sc-tab"
              onClick={() => pick(i)}
            >
              <span className="sc-num">0{i + 1}</span>
              <b>
                {d.title}
                {/* The space lets the tag wrap to its own line on a narrow card. */}
                {!isLive(d) && (
                  <>
                    {' '}
                    <small className="sc-tag">Screens</small>
                  </>
                )}
              </b>
              <span className="sc-blurb">{d.blurb}</span>
            </button>
          ))}
        </div>

        <div className="sc-stage" id="sc-panel" role="tabpanel" aria-labelledby={`sc-tab-${active}`}>
          <div className="browser sc-window">
            <div className="s-device-bar">
              <i />
              <i />
              <i />
              <span className="s-url">{app.url ? host(app.url) : app.where}</span>
            </div>
            <div className="sc-view" ref={view} style={{ '--desktop': `${DESKTOP}px` } as CSSProperties}>
              {app.shots.map((s, i) => (
                <img
                  key={s.src}
                  className={i === frame && !live ? 'on' : ''}
                  src={shot(s.src)}
                  alt={s.alt}
                  width={1440}
                  height={900}
                  loading="lazy"
                  decoding="async"
                />
              ))}
              {live && app.url && (
                <>
                  {!loaded && (
                    <span className="sc-loading">
                      <i /> Starting {app.title}…
                    </span>
                  )}
                  <iframe
                    key={app.url}
                    src={app.url}
                    title={`${app.title}, running live`}
                    allow="geolocation; clipboard-write"
                    onLoad={() => setLoaded(true)}
                  />
                </>
              )}
            </div>
          </div>

          <div className="sc-actions">
            {app.embed && app.url && (
              <button className="pill pill--ink sc-run" onClick={() => (live ? (setLive(false), setLoaded(false)) : setLive(true))}>
                {live ? 'Back to screenshot' : 'Run it here'}
              </button>
            )}
            {app.url ? (
              <a className="pill pill--line" href={app.url} target="_blank" rel="noreferrer">
                Open in a new tab <Arrow />
              </a>
            ) : (
              app.code && (
                <a className="pill pill--line" href={app.code} target="_blank" rel="noreferrer">
                  View the code <Arrow />
                </a>
              )
            )}
            {app.shots.length > 1 && !live && (
              <div className="sc-dots" aria-label="Screens">
                {app.shots.map((s, i) => (
                  <button key={s.src} aria-label={`Screen ${i + 1}`} aria-pressed={i === frame} onClick={() => setFrame(i)} />
                ))}
              </div>
            )}
            {app.note && <span className="sc-note">{app.note}</span>}
          </div>
        </div>
      </div>
    </section>
  )
}
