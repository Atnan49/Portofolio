# Pure Content-Driven Cinematic Choreography Design Specification

**Design Read:** Personal portfolio and engineering profile for Atnan Septian Wijanarko (clients, recruiters, technical peers), high-contrast monochrome architectural editorial layout with content-first choreography across desktop and mobile, dial `ENERGY 3 / RHYTHM 3 / MOTION 3`.

## 1. Architectural Shift (Zero 3D Object, Pure Content & Responsive First)

Removing the WebGL 3D backdrop eliminates visual overlap behind text and mobile cards while cutting client JS size dramatically. All motion now lives directly inside the typography, studio portrait, project imagery, and full-viewport monochrome curtains:

- **Desktop & Mobile Parity**: Desktop uses focused selective pins (`#hero`, `#tentang`, `#karya`) for theater-grade transitions; mobile (`< 1024px`) runs clean unpinned scroll-driven choreography so vertical reading never traps or clips taller phone content.
- **No Recursive `autoSplit` Loops**: `createScrubbedSplitReveal` instantiates `SplitText` cleanly inside `useGSAP` / `gsap.matchMedia()` scopes without recursive `onSplit` / manual `ResizeObserver` refresh cycles.

## 2. Four-Act Content Choreography

### Act 01: Hero Load Entrance & Split-Aperture Exit (`HeroSection.tsx`)
- Immediate ~0.9s load cascade (`expo.out`) reveals `Atnan Septian` / `Wijanarko` in large frameless `Playfair Display`, hairline divider, role, intro, and CTAs while the studio portrait opens vertically via `clip-path` shutter + `scale: 1.14 -> 1.0`.
- Subtle architectural margin lines and corner crop-marks frame the open page without obscuring text on phones.
- **Desktop (`>= 1024px`)**: Pinned Split-Aperture Exit (`id: "hero-stage-pin"`, `+=620`, `scrub: 0.5`) holds `0.00 -> 0.10`, then parts `.js-hero-left` wide left and `.js-hero-right` wide right across `0.10 -> 1.00`.
- **Mobile (`< 1024px`)**: `.js-hero-mobile-wrap` glides and fades gracefully on exit while `.js-hero-portrait-img` adds gentle inner vertical parallax.

### Act 02: About Scroll-Lit Manifesto & Shutter Wipe (`AboutSection.tsx`)
- **Desktop (`>= 1024px`)**: Pinned `100svh` editorial stage (`id: "about-stage-pin"`, `+=860`, `scrub: 0.55`) illuminates each word of `aboutLead` sequentially (`opacity: 0.18 -> 1.0`), settles into clean reading hold, and exits via an upward full-viewport shutter wipe (`clipPath: inset(0% 0% 100% 0%)`).
- **Mobile (`< 1024px`)**: Unpinned scrubbed word illumination and shutter recede on clean `#F7F7F5` / `#0A0A0A` surfaces.

### Act 03: Selected Works Desktop `100svh` Reel & Mobile Full-Width Case-Study Cards (`WorkSection.tsx`)
- **Desktop (`>= 1024px`)**: Pinned `100svh` widescreen showcase (`id: "work-reel-pin"`, `+=2000`, `scrub: 0.55`) stepping across 4 projects with Z-suck-out outgoing frames, zoom-sliced incoming frames, 3D hover tilt, and bottom 4-slot film-strip selector (`order-3`, placed first in DOM for forward `Tab` reachability into `liveUrl` and `repoUrl`).
- **Mobile (`< 1024px`)**: Replaces cramped small thumbnails with 4 full-width editorial showcase cards featuring `01 / 04`..`04 / 04` header bars, `Partner` badge on Miftah, widescreen `aspect-[16/10]` images with scrubbed vertical parallax (`yPercent: -7 -> 7`), untruncated titles/summaries/CTAs, shutter Enter, and receding Exit.

### Act 04: Expanding Obsidian Iris Contact (`ContactSection.tsx`) & Adaptive Floating Header (`Header.tsx`)
- `#kontak`'s `#0A0A0A` obsidian iris backdrop expands from framed inset (`top 92%`) to full viewport (`top 22%`) with scrubbed SplitText headlines, form fields, and footer completing cleanly before `maxScroll`.
- Floating `Header` carries a compact `01`..`04` scene indicator on both mobile and desktop (`overDarkStage` automatic contrast shift over `#kontak` even in Light Mode) and pin-aware smooth scrolling (`scrollToPortfolioAnchor`).
