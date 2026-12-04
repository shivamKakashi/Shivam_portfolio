// Page layouts. All three use the same content (data.ts) and colour themes (themes.ts).
// 'classic' and 'story' draw a 3D hero with Three.js; 'lite' has no 3D, only scroll effects.
export type LayoutId = 'classic' | 'story' | 'lite'

export const LAYOUT_KEY = 'layout'

// Network Information and Device Memory are not in every browser, so both are optional.
type NavigatorHints = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string }
  deviceMemory?: number
}

/** True when the visitor's device or settings suggest skipping the 3D scene. */
function prefersLight(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  const nav = navigator as NavigatorHints
  if (nav.connection?.saveData) return true
  if (['slow-2g', '2g', '3g'].includes(nav.connection?.effectiveType ?? '')) return true
  if (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) return true
  return false
}

/** A layout the visitor picked before wins. Otherwise: Lite on slow devices, the 3D layout everywhere else. */
export function initialLayout(): LayoutId {
  try {
    const saved = localStorage.getItem(LAYOUT_KEY)
    if (saved === 'classic' || saved === 'story' || saved === 'lite') return saved
  } catch {
    // Storage can be blocked in private browsing; fall through to the default.
  }
  return prefersLight() ? 'lite' : 'classic'
}
