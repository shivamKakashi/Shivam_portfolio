// Colour themes. The page colours for each theme are CSS variables in styles.css
// under [data-theme="<id>"]. The 3D hero colours are here.

export type ScenePalette = {
  sky: [string, string, string] // top, middle, horizon
  fog: number
  columns: number[] // dark → light, five shades
  caps: [number, number]
  floor: number
  hills: number
  gems: number[]
  laptops: [body: number, screen: number][]
  specks: number
}

export type Theme = {
  id: string
  name: string
  swatch: [string, string, string]
  themeColor: string // browser UI colour
  scene: ScenePalette // light valley, layout 1
  deepScene: ScenePalette // dark canyon, layout 2
}

export const themes: Theme[] = [
  {
    id: 'forest',
    name: 'Forest',
    swatch: ['#163f34', '#f1f4ee', '#b9e2c9'],
    themeColor: '#f1f4ee',
    scene: {
      sky: ['#f2f4e8', '#eaf1e4', '#cfe5d6'],
      fog: 0xe6efe3,
      columns: [0x24604b, 0x3a8064, 0x5c9f80, 0x8fc2a5, 0xb5d8c2],
      caps: [0xeef0df, 0xd9e8d6],
      floor: 0x8fc3a6,
      hills: 0xb9d8c3,
      gems: [0x1e5a44, 0x3d8a67, 0x9fd0b3, 0xe7ecd8],
      laptops: [
        [0x2e7558, 0xbfe3cd],
        [0xd9e8d6, 0x1e5a44],
      ],
      specks: 0xf4f6ec,
    },
    deepScene: {
      sky: ['#2c6b55', '#8cc7a8', '#eaf4e6'],
      fog: 0xcfe8d8,
      columns: [0x0f3a2e, 0x15493a, 0x1d5a47, 0x2a6d56, 0x3f8468],
      caps: [0x5e9c84, 0x9fd0b3],
      floor: 0x1d5a47,
      hills: 0x9fd0b3,
      gems: [0xb9e2c9, 0xeef4ea, 0x5e9c84, 0xffffff],
      laptops: [
        [0xd9e8d6, 0x1e5a44],
        [0x2e7558, 0xbfe3cd],
      ],
      specks: 0xeef6ee,
    },
  },
  {
    id: 'cocoa',
    name: 'Cocoa',
    swatch: ['#3b2418', '#f2e8da', '#8ec5ff'],
    themeColor: '#f2e8da',
    scene: {
      sky: ['#c9e2fd', '#e9e8e6', '#f2e8da'],
      fog: 0xefe6da,
      columns: [0x3b2418, 0x5a3a28, 0x7d5a43, 0xa8876c, 0xc9b096],
      caps: [0xf6eee2, 0xeadcc8],
      floor: 0xb79c80,
      hills: 0xd9cbb8,
      gems: [0x3b2418, 0x8ec5ff, 0x5fa8f5, 0xf2e8da],
      laptops: [
        [0x3b2418, 0x8ec5ff],
        [0xf2e8da, 0x3b2418],
      ],
      specks: 0xffffff,
    },
    deepScene: {
      sky: ['#4a2f20', '#a9cbeb', '#f2e8da'],
      fog: 0xe7ddd0,
      columns: [0x24150e, 0x321e14, 0x43291c, 0x5a3a28, 0x7a5840],
      caps: [0xa8876c, 0x8ec5ff],
      floor: 0x321e14,
      hills: 0xc9b096,
      gems: [0x8ec5ff, 0xf2e8da, 0x5fa8f5, 0xffffff],
      laptops: [
        [0xf2e8da, 0x3b2418],
        [0x3b2418, 0x8ec5ff],
      ],
      specks: 0xffffff,
    },
  },
  {
    id: 'sage',
    name: 'Sage',
    swatch: ['#9caf88', '#f7f5ef', '#e8412c'],
    themeColor: '#f7f5ef',
    scene: {
      sky: ['#f7f5ef', '#f0f1e8', '#dfe6d4'],
      fog: 0xeef0e6,
      columns: [0x56664a, 0x75876a, 0x9caf88, 0xb9c8a8, 0xd3dcc6],
      caps: [0xf7f5ef, 0xebe8dc],
      floor: 0xa9b996,
      hills: 0xd8dfcd,
      gems: [0xe8412c, 0x9caf88, 0x56664a, 0xf7f5ef],
      laptops: [
        [0x9caf88, 0xf7f5ef],
        [0xf7f5ef, 0xe8412c],
      ],
      specks: 0xffffff,
    },
    deepScene: {
      sky: ['#4b5a40', '#b4c4a2', '#f7f5ef'],
      fog: 0xe4e9da,
      columns: [0x2a3424, 0x37442f, 0x46553b, 0x5d6f50, 0x7d9169],
      caps: [0x9caf88, 0xd3dcc6],
      floor: 0x37442f,
      hills: 0xc5d1b5,
      gems: [0xe8412c, 0xf7f5ef, 0xe8412c, 0xd3dcc6],
      laptops: [
        [0xf7f5ef, 0xe8412c],
        [0x9caf88, 0xf7f5ef],
      ],
      specks: 0xffffff,
    },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    swatch: ['#2b2d31', '#d9dadc', '#ffc93c'],
    themeColor: '#ececed',
    scene: {
      sky: ['#f1f1f2', '#e7e8e9', '#d9dadc'],
      fog: 0xe2e3e5,
      columns: [0x2b2d31, 0x3d4046, 0x5a5d64, 0x8b8d92, 0xb4b5b8],
      caps: [0xe9eaeb, 0xd9dadc],
      floor: 0x9a9ca0,
      hills: 0xcfd0d3,
      gems: [0xffc93c, 0x2b2d31, 0x5a5d64, 0xd9dadc],
      laptops: [
        [0x2b2d31, 0xffc93c],
        [0xd9dadc, 0x2b2d31],
      ],
      specks: 0xffffff,
    },
    deepScene: {
      sky: ['#2b2d31', '#8d8f94', '#ececed'],
      fog: 0xd6d7d9,
      columns: [0x17181b, 0x212327, 0x2b2d31, 0x3d4046, 0x585b62],
      caps: [0x8b8d92, 0xc4c5c8],
      floor: 0x212327,
      hills: 0xc4c5c8,
      gems: [0xffc93c, 0xd9dadc, 0xffc93c, 0x8b8d92],
      laptops: [
        [0xd9dadc, 0x2b2d31],
        [0x2b2d31, 0xffc93c],
      ],
      specks: 0xffffff,
    },
  },
]

export const THEME_KEY = 'theme'

export function initialTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  return themes.find((t) => t.id === saved) ?? themes[0]
}
