// Page layouts. Both use the same content (data.ts) and colour themes (themes.ts).
// 'classic' and 'story' draw a 3D hero with Three.js; 'lite' has no 3D, only scroll effects.
export type LayoutId = 'classic' | 'story' | 'lite'

export const LAYOUT_KEY = 'layout'

export function initialLayout(): LayoutId {
  try {
    const saved = localStorage.getItem(LAYOUT_KEY)
    return saved === 'story' || saved === 'lite' ? saved : 'classic'
  } catch {
    return 'classic'
  }
}
