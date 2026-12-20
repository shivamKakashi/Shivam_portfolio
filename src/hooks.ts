// Scroll effects shared by both layouts.
import { useEffect, useRef, useSyncExternalStore } from 'react'

/* ---------- One scroll loop for the whole page ---------- */

type ScrollJob = { read: () => void; write: () => void }
const jobs = new Set<ScrollJob>()
let frame = 0

function flush() {
  frame = 0
  // Every layout read comes before any style write. Mixing them makes the browser
  // lay the page out again for each job (a "forced reflow").
  const now = [...jobs]
  now.forEach((j) => j.read())
  now.forEach((j) => j.write())
}

/** Runs every scroll job on the next frame. */
export function requestScrollFrame() {
  if (!frame) frame = requestAnimationFrame(flush)
}

/** Runs a job now-ish and then once per frame while the page scrolls or resizes. */
export function onScrollFrame(job: ScrollJob) {
  if (!jobs.size) {
    window.addEventListener('scroll', requestScrollFrame, { passive: true })
    window.addEventListener('resize', requestScrollFrame)
  }
  jobs.add(job)
  requestScrollFrame()
  return () => {
    jobs.delete(job)
    if (jobs.size) return
    window.removeEventListener('scroll', requestScrollFrame)
    window.removeEventListener('resize', requestScrollFrame)
    cancelAnimationFrame(frame)
    frame = 0
  }
}

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (changed) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', changed)
      return () => mq.removeEventListener('change', changed)
    },
    () => window.matchMedia(query).matches,
  )
}

export function useInView() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.15 },
    )
    document.querySelectorAll('.mask, .fade').forEach((el) => io.observe(el))
    // Looping animations pause while their section is off screen (see [data-off] in styles.css).
    const away = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute('data-off', !e.isIntersecting)),
      { rootMargin: '100px' },
    )
    document.querySelectorAll('main section').forEach((el) => away.observe(el))
    return () => {
      io.disconnect()
      away.disconnect()
    }
  }, [])
}

/** Writes scroll progress through a tall element (0 → 1) into the CSS variable --p,
 *  and passes it to onProgress for anything CSS alone cannot do. onProgress runs with
 *  the style writes, so it must not read layout. */
export function useScrollProgress<T extends HTMLElement>(onProgress?: (p: number, el: T) => void) {
  const ref = useRef<T>(null)
  const cb = useRef(onProgress)
  useEffect(() => {
    cb.current = onProgress
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let p = 0
    let last = -1
    return onScrollFrame({
      read() {
        const r = el.getBoundingClientRect()
        const total = r.height - window.innerHeight
        p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0
      },
      write() {
        // Unchanged for every section that is fully above or below the screen.
        if (p === last) return
        last = p
        el.style.setProperty('--p', p.toFixed(3))
        cb.current?.(p, el)
      },
    })
  }, [])
  return ref
}

/** Resolves once the hero's text has begun to fade in and the browser has a spare moment.
 *  The 3D scene waits for this, so building it never delays the text. */
export function heroTextShown(hero: HTMLElement) {
  return new Promise<void>((done) => {
    const next = () => {
      clearTimeout(fallback)
      hero.removeEventListener('transitionstart', onStart)
      // Safari has no requestIdleCallback.
      if ('requestIdleCallback' in window) window.requestIdleCallback(() => done(), { timeout: 1000 })
      else setTimeout(done, 100)
    }
    const onStart = (e: TransitionEvent) => {
      if ((e.target as Element).classList.contains('fade')) next()
    }
    hero.addEventListener('transitionstart', onStart)
    // With reduced motion nothing transitions.
    const fallback = setTimeout(next, 1200)
  })
}
