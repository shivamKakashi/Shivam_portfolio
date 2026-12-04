# Shivam Rai — Portfolio

My personal portfolio site, built with React, TypeScript and Vite. The 3D hero uses Three.js, and all styling is in one CSS file.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
npm run preview  # serve the production build
```

## Edit the content

All text, projects and links are in [`src/data.ts`](src/data.ts). Layout is in [`src/App.tsx`](src/App.tsx), styles are in [`src/styles.css`](src/styles.css), and the 3D hero scene is in [`src/scene.ts`](src/scene.ts). Visitors who turn off motion in their system settings get a still scene and no animations.

To show a LinkedIn link, set `profile.linkedin` in `src/data.ts`.

## Colour themes

The site has four themes: Forest, Cocoa, Sage and Graphite. Visitors switch between them with the colour dots in the header, and their choice is remembered. Each theme has two parts:

- page colours: a `[data-theme='…']` block at the top of `src/styles.css`
- 3D hero colours: an entry in `src/themes.ts` (`scene` for layout 1, `deepScene` for layout 2)

To add a theme, copy one of each, give it a new id, and change the colours.

## Layouts

The site has three layouts, and all three use the same content and themes. Visitors switch with the two icons in the header, and their choice is remembered.

- Layout 1, Bento (`src/Classic.tsx`): the original page.
- Layout 2, Story (`src/Story.tsx` and `src/story.css`): one long scroll story. It has a framed 3D canyon, a tangle that straightens into a line, three small demos, a pinned panel that steps through your work, and open-source projects on a sideways track.

- Layout 3, Lite (`src/Lite.tsx` and `src/lite.css`): the same design with no 3D rendering. It never downloads Three.js, and its effects are scroll and hover animations only. These include a shrinking hero, text that lights up as you scroll, stacking work cards, a timeline that fills in and sliding skill rows. Use it for slow devices, or if you want the lightest page.

Shared pieces such as the header, icons and reveal effects are in `src/shared.tsx` and `src/hooks.ts`. The browser-window mock-ups of your work projects, used by layouts 2 and 3, are in `src/screens.tsx`.

## Deploy

This is a static site. Import the folder on Vercel or Netlify: the build command is `npm run build` and the output folder is `dist`.
