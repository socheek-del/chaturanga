# Club design system: implementation plan (plat-025)

Status: **planned, not started** (2026-12-01). Only the draft token file `packages/ui/src/club.css` exists. No app imports it yet, and no live site has changed.

## Owner decisions (2026-12-01)

- The owner dislikes the current cream, parchment, orange and yellow look shared by most games. It should go everywhere.
- Every game uses **one shared palette**, "Classic club green". There are no per-game accent colors.
- The owner wants **consistent UI components, design language and overall interface** across the family, not only new colors.
- This replaces the "each game has its own design identity" rule in `AGENTS.md` and `packages/ui/TOKENS.md`. It also replaces the unapproved per-game designs (Chess "Marble", Shogi "Kaya", Janggi "Dancheong") and the approved Xiangqi "Mo" palette. Game-specific piece art and rules stay with each game.
- Still to ask the owner: whether `apps/beanroti` (app.beanroti.com, cobalt and lime) also moves to Club. This plan assumes **no**, because it is the beanroti brand rather than a Chaturanga game.

## 1. Design language

### Palette (light only; no app has a dark mode today)

| Role | Token | Value |
| --- | --- | --- |
| Page background | `--club-canvas` | `#f2f3f2` |
| Cards, panels | `--club-surface` | `#ffffff` |
| Wells, hover, tracks | `--club-surface-2` | `#e8ebe9` |
| Borders | `--club-line` | `#d3d8d5` |
| Text | `--club-ink` | `#1c211e` |
| Secondary text | `--club-muted` | `#5c6560` |
| Tertiary text | `--club-subtle` | `#7e8782` |
| Accent (buttons, links, focus) | `--club-primary` / `-shadow` / `-soft` | `#2e5b3f` / `#224530` / `#dde8e0` |
| Secondary accent | `--club-secondary` / `-shadow` / `-soft` | `#4a5a6e` / `#37455a` / `#e1e6ec` (muted slate) |
| Danger, check, red armies | `--club-danger` / `-shadow` / `-soft` | `#9e2b25` / `#75201b` / `#f4e1df` |
| Warning (not yellow) | `--club-warning` / `-shadow` / `-soft` | `#3f6c78` / `#2f525c` / `#dce8eb` |
| Text on accents | `--club-on-accent` | `#ffffff` |
| Modal scrim | `--club-scrim` | `#0f1311` |
| Board light / dark squares | `--club-board-light` / `-dark` | `#eeeed2` / `#769656` |
| Board lines, coordinates | `--club-board-line` / `-coordinate` | `#4b5a4f` / `#5c6560` |
| Selected, last move | `--club-board-selected` / `-last-move` | `rgb(186 202 68 / .62)` / `/ .42` |
| Check, legal hints | `--club-board-check` / `-hint` | `rgb(158 43 37 / .6)` / `rgb(28 33 30 / .32)` |

Contrast targets (check them in P5): ink on canvas and on surface, white on primary/secondary/danger/warning, muted on canvas, and coordinates on both board squares. All must reach WCAG AA (4.5:1 for body text).

Line-drawn boards (Xiangqi, Janggi, Shogi, Ko Shogi, Chu Shogi and similar) use the ivory `board-light` as the field, with `board-line` lines. They are not chequered.

### Typography

- One family for UI and headings: **Noto Sans**, self-hosted with `@fontsource/noto-sans`, already a dependency of 11 apps. Use 400, 600 and 700. Headings are 600 with `letter-spacing: -0.01em`. Drop the editorial serifs (Baskerville, Literata, Palatino, Iowan, "Open Plane"), IBM Plex Sans and Avenir.
- Keep the script fonts: Noto Sans Myanmar (Sittuyin), the CJK fallbacks (Xiangqi, Shogi, Janggi) and Prompt (Makruk Thai). `apps/makruk/web/src/product.test.ts` requires `--font-sans: 'Prompt'`; change Makruk to Noto Sans Thai only if the owner asks.
- Keep monospace and symbol stacks.

### Shape, elevation, motion

- Radii: 6px for small controls, 8px default (buttons, inputs), 12px for cards and modals. Circles and full pills only where the shape means something (avatars, dots, seat tokens).
- One card shadow: `--club-shadow`. No glow or coloured shadows.
- Buttons stop lifting on hover (`hover:-translate-y-px`) and stop scaling on press. Hover darkens the colour; focus shows the 2px primary outline. Calmer motion fits the more mature audience.

## 2. Current state (inventory, 2026-12-01)

- **About 30 web apps**, each with one `apps/<game>/web/src/index.css` that defines its own palette (`:root` variables plus `@theme inline`). Colour literals: about 1,709 hex and 391 `rgb()/hsl()` in CSS, 363 hex in TS/TSX (board themes, SVG piece art, inline styles), and 348 in `public/` and `index.html` (icons, manifests, `theme-color`). The shared packages (`ui`, `board-ui`, `game-shell`) contain **no** hex values: they use tokens (`bg-primary`, `bg-surface`, `border-line`, `text-on-accent`, `shadow-card`…), listed in `packages/ui/TOKENS.md`.
- **Three page archetypes**, all visible in a 28-site screenshot montage taken 2026-12-01:
  1. *Platform app shell*, with a left nav, a coloured header card and tiles: chess, makruk (th-chess), sittuyin (my-chess), xiangqi (cn-chess), shogi (jp-chess), janggi (kr-chess). These have 20–29 TSX files and heavy `@chaturanga/ui`/`game-shell` use.
  2. *Classic hero*, with a serif title, a board on the right, a list of modes and a "More games" footer: acedrex, chaturanga, courier, maharajah, shatar, shatranj, tamerlane, plus hiashatar and shatra in a similar style. These have 5 TSX files each and a gradient parchment background.
  3. *Editorial landing*, each with its own top nav, a large italic serif hero and its own product name: chaturaji, congo ("Chess of the river"), crazyhouse, fortress, fourchess ("Fourfold"), infinite-chess ("Open Plane"), jesonmor, ko-shogi ("Field Atlas"), rithmomachia ("Number Cabinet"), senterej ("Field of Ochre"), suffragetto, chu-shogi ("Meridian Table"), dameo ("Route atlas"), arimaa ("Field Manual"), threechess. These have 3–11 TSX files and 200–1,600 lines of bespoke CSS (fortress 1,614; congo 1,071; crazyhouse 979).
- Per-app reuse, as files importing ui / game-shell / board-ui: platform apps 8–11 / 20–29 / 2–4. Classic 1 / 4 / 1. Editorial 0–4 / 1–8 / 0–5. Fortress and threechess use almost no shared UI.
- Selectable board themes with user-visible names: `apps/{chess,makruk,shogi,xiangqi,janggi,sittuyin}/web/src/features/board/themes.ts`, with a picker in each `pages/SettingsPage.tsx`. Chess: `marble` (default), `olive`, `night`. Saved settings store the theme id.
- Single board themes in code: `apps/<game>/web/src/board.tsx` (classic games, ko-shogi, chu-shogi, rithmomachia, shatra, dameo) and `apps/{chaturaji,fourchess}/web/src/pages/GameBoard.tsx`. Some use `board: 'transparent'` and draw the squares in CSS.
- Seat and side colours whose **names mean something in the UI and rules**: fourchess `--red/--blue/--yellow/--green` and `.token-r/b/y/g`; chaturaji `--red/--green/--yellow/--black`; fortress `--red/--blue` (+`-light`); threechess `--red/--blue/--black-seat/--gold`; arimaa `--gold` (the Gold side); xiangqi and janggi red, blue and green armies.
- PNG icons that need regenerating, because they can't be recolored as text: `icon-192.png` and `icon-512.png` in acedrex, chaturanga, courier, maharajah, shatar, shatranj, tamerlane, hiashatar and shatra. Check every app's `og-image` too.
- Fonts: `PRODUCT.fonts` in each `product.config.ts`. Fonts are self-hosted through `@fontsource` imports in `main.tsx`. Editorial apps declare `@font-face` for Literata, IBM Plex and Open Plane in CSS.

## 3. Phases

Each phase ends with `npm run verify` green and a commit to `main`. Release happens only in phase 6.

### P0. Baseline

Run `./init.sh`. On the owner's Mac there is no nvm, so put Node 22 on PATH instead (`/private/tmp/node22/node_modules/.bin`, which may vanish; otherwise install Node 22.23.1) and set `NODE_OPTIONS=--no-experimental-webstorage`. Take before screenshots of every app (home, game screen, lesson, online lobby) at 1280px and 390px for comparison.

### P1. Tokens and primitives (`packages/ui`)

1. Finish `packages/ui/src/club.css` (draft present) and add `"./club.css": "./src/club.css"` to the `@chaturanga/ui` package exports. Apps import it right after `@import 'tailwindcss'`, by relative path like their existing `@source` lines: `@import '../../../../packages/ui/src/club.css';`.
2. Make club.css also provide the full `@theme inline` colour mapping that every app now repeats (`--color-canvas`, `--color-surface`, … `--color-scrim`, `--color-gold`, `--color-on-gold`, `--color-on-warning`). Point them at `--club-*`, so an app no longer defines palette tokens. Map `gold` to `--club-board-dark` and `on-gold`/`on-warning` to white.
3. Restyle the primitives: `Button` (radius 8px, no translate/scale, hover by colour, `rounded-full` only for `size="icon"`), `Card` (12px, drop `hover:-translate-y-0.5`), `Modal` (12px), `Badge`, `SegmentedControl`, `Switch`, `ProgressBar`. Keep the APIs and variants unchanged so nothing else breaks.
4. Rewrite `packages/ui/TOKENS.md`: tokens now come from club.css, and apps add only game-specific tokens such as seat colours and piece art.
5. Check `packages/board-ui` defaults (`DEFAULT_ATTACK_OWN/ENEMY`) and `packages/game-shell/src/ui` for hard-coded colours. None were found by hex search; re-check `rgb(`.

### P2. Migration and lint tool (`scripts/design/club-palette.mjs`)

Build one Node script with two modes, plus vitest tests of its colour rules:

- `--check` (new `npm run lint:palette`, added to `verify`): fails on any colour in `apps/*/web/{src,public,index.html,vite.config.ts}` with OKLCH chroma above 0.05 and a hue between 45° and 115° (orange and yellow), unless that line carries a `club-allow: <reason>` comment. This guards the palette for future games.
- `--write <app>`: migrates one app at a time.
  1. **Exact tokens by name.** A custom property named `canvas|bg|background|page|paper`, `surface|card|panel`, `surface-2|surface-alt|sunken`, `line|border|rule|hairline`, `ink|text|fg`, `muted`, `subtle|faint`, `primary|accent|brand` (+`-shadow|-strong|-dark`, `-soft|-tint`), `secondary*`, `danger|error*`, `warning*`, `on-accent|on-primary`, `scrim`, `gold*`, or `board-light|light-square|square-light` / `board-dark|dark-square|square-dark` becomes `var(--club-…)`. The same applies with a `--color-` prefix.
  2. **Named semantic colours keep their hue** but are muted to the Club chroma and lightness range: `red|crimson`, `blue`, `yellow`, `green`, `black|white`, `seat-color`, `.token-*`, and arimaa `--gold`. A Yellow seat stays recognisably yellow. Mark those lines `club-allow: seat colour`.
  3. **Any other literal** (hex 3/4/6/8 digits, `rgb()`/`rgba()` in both syntaxes, `hsl()`) goes through OKLCH and keeps its lightness and alpha:
     - chroma below 0.05 → neutral at hue 150° with chroma ≤ 0.006, which removes cream and beige;
     - hue below 38° or above 345° → crimson, hue 25°, chroma ≤ 0.13;
     - 38–200° (orange, gold, yellow, green, teal) → forest, hue 150°, chroma ≤ 0.09;
     - 200–345° (blue, purple) → slate, hue 250°, chroma ≤ 0.045.

     Clamp the result back into the sRGB gamut by lowering chroma. Write it in the input's format.
  4. **Fonts.** `font-family` and `--font-*` values become `var(--club-font)`, or `'Noto Sans', …` in `@theme`. Script stacks (Myanmar, Thai, CJK), monospace and symbol stacks are skipped.
  5. **Radii.** In `border-radius` and `--radius*`: 4–8px → 6px, 8–16px → 8px, 16–60px → 12px. Values of 0, ≥100px and `%` are kept.
  6. Process tests too, so tests that assert a colour change in step with the source. Print every changed literal for review.

  Guard: hex matching must ignore URL fragments and ids such as `#add` or `#bad`. Only rewrite inside CSS values, quotes, template strings and SVG attributes. Review any letters-only changes by hand.

### P3. Apply per app (one commit per archetype group)

For every app:

1. Import club.css, run `--write`, and delete now-redundant palette and `@theme` colour lines.
2. Fonts: add `@fontsource/noto-sans` (latin 400/600/700) to the apps that lack it, update `main.tsx`, and set `PRODUCT.fonts` to `['Noto Sans', …script fonts]`. Remove the unused `@font-face` blocks.
3. Boards: make the default theme Club (ivory/green chequer, or ivory field with green-grey lines for line-drawn boards). For the six apps with a theme picker, change only the colours of the default theme. Keep its id, so saved settings still work, and relabel it "Club" in every locale. Recolor the other themes with the tool, and remove any alternative that turns cream or brown. The comment in `apps/chess/web/src/features/board/themes.ts` ("none is the bright green of the big chess sites") is superseded by the owner's choice of the classic tournament green. Copy no other site's piece sets or layout.
4. PWA: `theme_color`/`background_color` in `vite.config.ts` → `#2e5b3f`/`#f2f3f2`, and `<meta name="theme-color">` in `index.html`.
5. Icons: recolor the SVG icons (forest tile, white mark) and regenerate the nine PNG icon pairs listed above from SVG. Regenerate any Open Graph images that show the old palette.
6. Update each game's `docs/design.md` and its `AGENTS.md` lines: the identity is now "Club" plus the game's own piece art.

Order: P3a platform apps (chess, makruk, sittuyin, xiangqi, shogi, janggi). They lean most on shared primitives, so they prove the tokens. Then P3b classic hero apps, then P3c editorial apps.

### P4. One interface

Converge the three archetypes into one shell built from shared components in `packages/game-shell/src/ui`. Layout is shared, but content (names, art, lessons) stays with the game:

- `SiteHeader`: game mark and name, then Play · Learn · Online · Games, plus the language switch where a product has several languages. On phones it becomes the existing focus-mode bottom nav.
- `HomeHero`: title, one-line description, primary "Play" and secondary "Learn the rules", with a static board preview on the right (above the content on phones). No italic display type.
- `ModeList`: rows for Play the computer, Pass and play, Invite a friend and Quick match. Each mode appears only where the product supports it; the four-player games have no quick match.
- `SiteFooter`: `MoreGames`, feedback link, licence and source link.
- Game, lesson and online screens: the existing `GameScreen`, `LessonPlayer`, `OnlineLobby`, `OnlineRoom`, `PlayerBar` and `MoveList`, restyled by P1. Apps that render their own game screen (fortress, threechess, chaturaji, fourchess, infinite-chess) keep their board logic but switch to the shared controls, player bars and dialogs.

Product sub-brands ("Field Atlas", "Open Plane", "Number Cabinet", "Field of Ochre", "Meridian Table", "Route atlas") become plain game names. Confirm with the owner before removing a name from page titles and manifests, because SEO titles change.

### P5. Verification

- `npm run verify`, including the new `lint:palette`. Build every product (`npm run build:<game>` for all). Run each app's Playwright suites, which may assert visible text or layout.
- Before/after screenshot montage of every app (home, game, lesson, online) at 1280px and 390px. Check that no cream, orange or yellow surfaces remain, and that there is no horizontal scroll at 320px.
- Contrast check of the token pairs in section 1, and check that seat colours stay distinguishable in fourchess, chaturaji, fortress and threechess (red, blue, yellow, green).
- Record evidence in `feature_list.json` (plat-025) and `claude-progress.md`.

### P6. Release (Melon)

Pushing to `main` changes nothing live. Every product is released from Melon (`docs/MELON-RELEASE.md`):

- 28 products are live, and their online rooms hold **production state and secrets**. The 7 original sites run on `chaturanga-origin-*`; the 21 promoted on 2026-12-01 run on `chaturanga-stage-*` ports 19897–19926. A restyle is an update to an existing online product, so follow the runbook's state-handoff path: stopped writer, verified backup, the same secret and state directory, and a schema-compatible rollback. Do not stage fresh state.
- Release one archetype group at a time and run public smoke after each. Re-publish the app directory icons (`apps/beanroti/web/public/apps.json` points at each app's icon) after the icons change.
- Arimaa and Dameo are still private (licence and trademark gates). Restyle them with the rest, but leave them unpromoted.

## 4. Risks

- Automated recoloring of ~2,800 literals will misjudge some colours (shadows, piece art, illustrations). Phase P5's per-app screenshot review is mandatory, not optional.
- The language switch and focus-mode nav differ per app; P4 must keep each app's locales and storage keys (`PRODUCT.storagePrefix`) unchanged.
- The guard against copying Duolingo still applies: no chunky 3D buttons and no bright #58cc02 green. The club palette is muted forest, not Duolingo green.
