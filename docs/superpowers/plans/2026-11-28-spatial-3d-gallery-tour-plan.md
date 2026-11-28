# Spatial 3D Gallery Tour (Inside-Out + Left-to-Right) Implementation Plan

> **For agentic workers:** Executing inline via `superpowers:executing-plans` per user's direct instruction ("coba pendekatan ini. jangan dari atas ke bawah, tapi dari dalam ke luar dan dari kiri kekanan").

**Goal:** Design the Inside-Out -> Left-to-Right Monochrome 3D Gallery Tour in **FigCraft** and **EffectCraft**, then implement and verify the full interactive **Three.js** web portfolio on branch `feat/spatial-monochrome-threejs` in `D:\Portofolio`.

**Architecture:** One persistent full-viewport Three.js WebGL `<canvas>` running a damped camera rail from deep inside Chamber 01 (`z = -30 -> +4`, Inside -> Out emergence through nested portals) then laterally left-to-right across Chambers 02..04 (`x = -18 -> +18 -> +36 -> +58`), backed by semantic HUD/station controls, click-to-zoom monolith raycasting, and a complete 2D `Mode Baca` fallback.

**Tech Stack:** FigCraft MCP, EffectCraft MCP, React 19, TypeScript 5.7, Vite 6, Tailwind CSS v4, Three.js (`^0.187.0`), Vitest 3.

**Spec:** `D:\Portofolio\docs\superpowers\specs\2026-11-28-spatial-3d-gallery-tour-design.md`

## Global Constraints
- Never modify `main` branch or `D:\Portofolio\Untitled.figcraft`.
- Strict monochrome palette with verified WCAG AA contrast (`#080808`/`#141414`/`#F5F5F2`/`#C8C8C4`/`#A6A6A2`/`#767676` Dark; `#F4F4F0`/`#FFFFFF`/`#080808`/`#3A3A36`/`#575752`/`#6B6B66` Light).
- Verified content only from `src/data/portfolio.ts` and `public/images/*`; zero fake stats, testimonials, emojis, buzzwords, or em dashes (`—`).
- Mandatory accessibility: `Jeda 3D` pause toggle (`aria-pressed`), `Mode Baca` 2D toggle + automatic WebGL fallback, keyboard `Tab`/`ArrowLeft`/`ArrowRight`/`Escape`, `>= 44x44px` touch targets, `prefers-reduced-motion: reduce`.

## Review Focus
1. **Wheel & trackpad input normalization**: Vertical `deltaY` and horizontal `deltaX` (plus Safari/Windows wheel scales) must move the Inside-Out -> Left-to-Right rail smoothly without locking inside a focused `<textarea>` or open dossier drawer.
2. **Monolith zoom state exit**: Clicking a 3D monolith locks camera focus to that monolith; scrolling past threshold, clicking `Kembali ke Galeri`, clicking another station, or pressing `Escape` must cleanly release focus.
3. **Chamber 04 inverted HUD contrast**: Entering Chamber 04 flips chamber polarity; top/bottom HUD tokens must invert cleanly in BOTH Dark and Light themes without dropping below 4.5:1.
4. **WebGL context loss / unavailable WebGL**: Failing WebGL init or `webglcontextlost` must degrade cleanly to `FlatReadingView` with an explicit status notice and zero uncaught errors.
5. **Mobile (`390px`) & Tablet (`768px`) touch parity**: Touch horizontal/vertical swipe plus explicit `44px` Previous/Next dock buttons and labeled native `<dialog>` `Menu` drawer must operate without overflow or clipping.

---

### Task 1: ArtCraft FigCraft 9-Frame Horizontal Spatial Design & Prototype
- Create `D:\Portofolio\portfolio-v2-gallery-tour.figcraft` via `figcraft` MCP (9 frames left-to-right: `01A Core Inside Dark`, `01B Portal Outward Light`, `02 Galeri Karya L-to-R Dark`, `02B Karya Zoom Detail Dark`, `03 Studio Outward Stack Dark`, `04 Pavilion Kontak Inverted`, `01 Atrium Tablet 768 Dark`, `01 Atrium Mobile 390 Dark`, `01 Mobile Menu Drawer 390 Dark`), embedding real portrait & 4 project screenshots.
- Wire `create_prototype_link` transitions (`push` left/right + `smartAnimate`) across stations, monolith zoom, theme switch, and mobile menu drawer.
- Export 2x PNG previews to `D:\Portofolio\docs\artcraft-previews\` and visually inspect via `read_file`.

### Task 2: ArtCraft EffectCraft 6-Second Inside-Out -> Left-to-Right Motion Study
- Build `D:\Portofolio\portfolio-v2-gallery-intro.ecproj` via `effectcraft` MCP (`1920x1080`, `30fps`, `6s`): Inside->Out portal pullback (`0-2s`), Left->Right 4-work gallery sweep (`2-4.5s`), Inverted Pavilion settle (`4.5-6s`).
- Render 6-frame contact sheet via `render_preview` (`times: [0.3, 1.3, 2.5, 3.6, 4.7, 5.6]`) and save preview PNG to `D:\Portofolio\docs\artcraft-previews\effectcraft-gallery-study.png`; visually inspect via `read_file`.

### Task 3: Pure Spatial State & Theme Utilities (TDD)
- Create `src/utils/galleryState.ts` and `src/utils/__tests__/galleryState.test.ts` testing: Inside-Out camera emergence (`z: -30 -> +4`), Left-to-Right gallery sweep (`x: -18 -> +18 -> +36 -> +58`), active chamber resolution (`0..3`), monolith focus camera pose, index wrap/step cycling, wheel/swipe delta clamping, and Chamber 04 inverted HUD polarity.
- Update `src/utils/theme.ts`, `index.html`, and `src/utils/__tests__/portfolioUtils.test.ts` for Dark-first default (`stored ?? "dark"`) + explicit `"dark" | "light"` toggle persistence.
- Run `npm test` (red -> green).

### Task 4: Persistent Three.js 4-Chamber Spatial Engine (`GalleryCanvas3D.tsx`)
- Build `src/components/GalleryCanvas3D.tsx` rendering:
  - Chamber 01 Core Atrium (`z: -36..-4`): matte faceted monolith core + crisp `EdgesGeometry` ribs + orbiting rings + 3 concentric architectural emergence portals (`z = -24, -14, -4`), pointer parallax + drag-to-orbit + click impulse.
  - Chamber 02 Galeri Karya (`x: -18, -6, +6, +18`, `z: -4`): 4 backlit monolith planes textured with `/images/projects/*.webp`, raycaster hover cursor + click zoom, subtle monochrome-to-focus lighting.
  - Chamber 03 Studio (`x: +36`): backlit portrait plate (`/images/atnan-portrait.webp`) + 3 concentric architectural stack slabs expanding inside-out along `+Z` when selected/hovered.
  - Chamber 04 Pavilion Kontak (`x: +58, z: +11` camera): inverted stark light/dark architectural pavilion frame + monolithic beacon.
- Implement live Dark/Light material & fog switching, `Jeda 3D` pause, `Reset Sudut`, `prefers-reduced-motion`, tab visibility pause, `webglcontextlost` fallback callback, and full Three.js GPU disposal.

### Task 5: HUD, Chamber Overlays, Dossier Drawer, Contact Desk & Flat Reading Mode
- Update `index.html` (Google Fonts `Syne` + `Source Sans 3`, Dark-first anti-FOUC script) and `src/index.css`.
- Create `src/components/GalleryHud.tsx`, `src/components/ChamberOverlays.tsx`, `src/components/FlatReadingView.tsx`, and wire `src/App.tsx` (removing obsolete pinned-scroll components cleanly).
- Ensure wheel (`deltaY` + `deltaX`), touch swipe, `ArrowLeft`/`ArrowRight`/`Escape`, dossier drawer focus management, contact form validation + copy email, and `Mode Baca` 2D view all work cleanly.

### Task 6: Build, Test, Live Browser Verification & Antislop Delivery Gate
- Run `npm test` and `npm run build` (`tsc -b && vite build`).
- Launch local server and verify live in browser across Desktop (`1440`), Tablet (`768`), Mobile (`390`), Dark & Light modes, 3D Mode (Inside->Out, Left->Right, monolith zoom, `Jeda 3D`, `Reset Sudut`) & `Mode Baca`, keyboard Tab/Enter/Escape, contact form validation, and zero console errors.
- Commit cleanly on `feat/spatial-monochrome-threejs` and present full `antislop` Delivery Gate report.
