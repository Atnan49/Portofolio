# Spatial 3D Gallery Tour (Inside-Out + Left-to-Right) Design Specification

**Design Read:** Reading this as: Interactive 3D monochrome exhibition portfolio for clients, recruiters, and engineering peers of Atnan Septian Wijanarko, built as a continuous 4-chamber Three.js architectural tour moving **inside-to-outside** (Z-depth emergence) then **left-to-right** (horizontal X-axis glide) with ArtCraft visual/motion direction, dial `ENERGY 3 / RHYTHM 3 / MOTION 3`.

## 1. Intent and Spatial Trajectory

Replace conventional top-to-bottom vertical scrolling with a continuous **Inside-to-Outside -> Left-to-Right** 3D architectural monochrome gallery tour:

1. **Phase 01 — Core Atrium (Inside -> Out Emergence, `progress 0.00 -> 0.25`)**:
   - Visitor starts **deep inside** the monolithic dark chamber (`cam: [0, 1.75, -30] -> [0, 1.85, +4]`), facing the rotating faceted monochrome sculpture + precision rings (`Atnan Septian Wijanarko`).
   - Advancing pulls the camera **outward from inside to outside** (`-Z -> +Z`) through 3 concentric architectural portal thresholds (`z = -24, -14, -4`), opening into the grand horizontal gallery wing.
2. **Phase 02 — Galeri Karya (Horizontal Left -> Right Sweep, `progress 0.25 -> 0.68`)**:
   - Camera glides laterally **left to right (`X: -18 -> +18`, `Z: +6`)** across 4 towering backlit exhibition monoliths displaying Atnan's verified project screenshots (`PARTI HIMATIF UMS 2026`, `QOMAR`, `Smart E-Book Digital Fikih`, `Miftah Kaidah Shorof`).
   - Clicking any 3D monolith (via `THREE.Raycaster`, `cursor: pointer`) or using the `01`..`04` selector/keyboard flies the camera directly up to that monolith and slides in the high-contrast Architectural Dossier Drawer (`Live URL`, `GitHub`, stack, summary, `Sebelumnya`/`Berikutnya`, `Kembali ke Galeri` / `Escape`).
3. **Phase 03 — Studio & Outward-Expanding Stack (Continuing Right + Inside-Out Layers, `progress 0.68 -> 0.85`)**:
   - Camera glides further **right (`X: +36`)**, pairing Atnan's backlit monochrome portrait plate (`atnan-portrait.webp`) on the left with **3 nested 3D stack slabs** (`Web & Frontend`, `Backend & Data`, `App, PWA & IoT`) on the right that physically expand **from inside outward (`+Z`)** when selected or hovered.
4. **Phase 04 — Pavilion Kontak (Far-Right Outward Exit into Inverted Light Pavilion, `progress 0.85 -> 1.00`)**:
   - Final rightward glide (`X: +58`) + outward pull (`Z: +11`) exits the dark corridor into the **inverted bright architectural light pavilion** (`#F4F4F0` in Dark mode; `#080808` in Light mode, HUD adapting automatically for >= 4.5:1 WCAG AA contrast), housing direct email copy (`atnanseptian1@gmail.com`), GitHub (`github.com/Atnan49`), accessible contact form (`mailto:` draft), and `Kembali ke Inti`.

- **No vertical webpage stack in 3D Mode:** Full-viewport `100vw x 100dvh` spatial stage driven by wheel (`deltaY` + `deltaX`), horizontal/touch swipe, bottom spatial rail dock (`01 Inti -> 02 Karya -> 03 Studio -> 04 Kontak` + `←`/`→` buttons), and keyboard (`ArrowLeft`/`ArrowRight`/`Tab`/`Escape`).
- **Accessibility & Fallback (`Mode Baca`):** One-click toggle (and automatic WebGL fallback) renders a crisp 2D monochrome horizontal-to-stacked reading layout with all real assets and full keyboard/mobile resilience (`R-03`, `R-27`, `R-32`, `R-39`).
- **Safety:** `main` branch and `D:\Portofolio\Untitled.figcraft` remain untouched.

## 2. Deliverables

1. **FigCraft (`D:\Portofolio\portfolio-v2-gallery-tour.figcraft`)**:
   - 9 frames laid out **left-to-right** mirroring the spatial journey (`01A Core Inside Dark`, `01B Portal Outward Light`, `02 Galeri Karya L-to-R Dark`, `02B Karya Zoom Detail Dark`, `03 Studio Outward Stack Dark`, `04 Pavilion Kontak Inverted`, `01 Atrium Tablet 768 Dark`, `01 Atrium Mobile 390 Dark`, `01 Mobile Menu Drawer 390 Dark`) with real portrait and 4 project screenshots embedded, wired via `create_prototype_link` (`push` left/right + `smartAnimate`), and exported as 2x PNG previews to `D:\Portofolio\docs\artcraft-previews\`.
2. **EffectCraft (`D:\Portofolio\portfolio-v2-gallery-intro.ecproj`)**:
   - 6-second (`1920x1080`, `30fps`) monochrome kinetic motion study animating **Inside -> Out** portal pullback (`0s-2s`), **Left -> Right** 4-work gallery sweep (`2s-4.5s`), and **Inverted Pavilion** settle (`4.5s-6s`), rendered as a 6-frame contact-sheet PNG to `D:\Portofolio\docs\artcraft-previews\effectcraft-gallery-study.png`.
3. **Interactive Three.js Web Build (`D:\Portofolio`, branch `feat/spatial-monochrome-threejs`)**:
   - React 19 + Vite + Tailwind v4 + TypeScript + `three` (`^0.187.0`), unit-tested with Vitest (`galleryState.test.ts`, `portfolioUtils.test.ts`) and verified live across Desktop `1440`, Tablet `768`, Mobile `390`, Dark & Light modes, 3D Mode & `Mode Baca`.

## 3. Verified Monochrome System (Computed via `antislop-human/contrast-check.py`)

- **Dark Gallery (Default):** Ground `#080808`, Surface `#141414`, Hairline `#2A2A2A`, Control Border `#767676` (`4.41:1`/`4.06:1`), Primary Ink `#F5F5F2` (`18.34:1`/`16.87:1`), Secondary `#C8C8C4` (`11.94:1`/`10.98:1`), Muted `#A6A6A2` (`8.20:1`/`7.54:1`).
- **Light Plaster Gallery:** Ground `#F4F4F0`, Surface `#FFFFFF`, Hairline `#D4D4CE`, Control Border `#6B6B66` (`4.86:1`/`5.36:1`), Primary Ink `#080808` (`18.16:1`/`20.03:1`), Secondary `#3A3A36` (`10.36:1`/`11.42:1`), Muted `#575752` (`6.59:1`/`7.27:1`).
- **Typography:** Display `Syne` (700/800) on Web (`Montserrat` ExtraBold in FigCraft, `Bahnschrift` Bold in EffectCraft); Body & UI `Source Sans 3` (400/600/700, `tabular-nums`).
- **Strict Non-Slop Lock:** `2px` architectural corners (no pills), zero em dashes, zero decorative emojis, zero invented numbers/testimonials/buzzwords, solid `>= 94%` backplates behind text overlays, `Jeda 3D` pause button (`aria-pressed`), and `prefers-reduced-motion` support.
