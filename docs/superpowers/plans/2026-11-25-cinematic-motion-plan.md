# Pure Content-Driven Cinematic Choreography Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove WebGL 3D background clutter, eliminate `RangeError` and `ResizeObserver` console errors, and upgrade both desktop and mobile content-driven animations (frameless shutter Hero, scroll-lit About manifesto, `100svh` desktop Work reel + full-bleed mobile Work case-study cards, and obsidian iris Contact).

**Architecture:** Deterministic phase logic sits cleanly in `src/utils/motionChoreography.ts` (`resolveHeroScrollState`, `resolveAboutPhaseState`, `resolveWorkReelState`, `resolveWorkProjectScrollTarget`, `resolveActiveSectionFromScroll`) with unit tests in Vitest. `src/lib/gsap.ts` removes `autoSplit` recursion and computes exact pin-aware anchor jumps. Components isolate mount entrance animations on child nodes and scroll-scrubbed exits on parent wrappers with `immediateRender: false`.

**Tech Stack:** React 19, TypeScript 5.7, Tailwind CSS v4, GSAP 3.15 (`ScrollTrigger`, `Flip`, `SplitText`, `@gsap/react`), Anime.js 4.5 (hover tilt), Vitest, Vite 6.

**Spec:** `docs/superpowers/specs/2026-11-25-cinematic-motion-design.md`

## Global Constraints
- Zero new npm dependencies; `Untitled.figcraft`, `Untitled.blend`, and `public/` untouched.
- Strict TypeScript (`tsc -b && vite build` exit 0, zero unused locals/parameters).
- Zero `three` / `HeroThreeStage` references remain in `src/`.
- Zero em dashes or emojis in code, comments, UI copy, docs, or final response.
- Zero `ConsoleErrors`, `RangeError`, or `ResizeObserver` warnings across `1440x900` and `390x844` (including resize switching).
- Keep `npx vite preview --port 4173 --strictPort` daemon running at completion.

---

### Task 1: Remove `HeroThreeStage.tsx` & TDD `motionChoreography.ts`
- **Files:** Remove `d:\Portofolio\src\components\HeroThreeStage.tsx`; update `d:\Portofolio\src\utils\__tests__\motionChoreography.test.ts` and `d:\Portofolio\src\utils\motionChoreography.ts`.
- [ ] Delete `HeroThreeStage.tsx`.
- [ ] Replace 3D tests with `resolveHeroScrollState` tests (`0..0.10` focus hold, `0.10..1.00` split exit, interactivity cutoff past `0.60`), confirm red phase (`npm test`), implement clean `motionChoreography.ts`, confirm green pass (`npm test`).

### Task 2: Fix `SplitText` Loop & Update Anchors (`src/lib/gsap.ts`)
- **Files:** `d:\Portofolio\src\lib\gsap.ts`
- [ ] Update `scrollToPortfolioAnchor` (`#hero -> 0`, `#tentang -> aboutPin * 0.66`, `#karya -> workPin.start + 20`, `#kontak -> top`).
- [ ] Remove `autoSplit: true` and `onSplit` callback from `createScrubbedSplitReveal`.

### Task 3: Root `App.tsx`, Adaptive `Header.tsx`, & Content-First `HeroSection.tsx`
- **Files:** `d:\Portofolio\src\App.tsx`, `d:\Portofolio\src\components\Header.tsx`, `d:\Portofolio\src\components\HeroSection.tsx`
- [ ] Clean Three.js telemetry from `App.tsx` while keeping active section tracking and header compactness.
- [ ] Refine `Header.tsx` mobile scene badge (`01`..`04`) and `min-h-11` hit targets cleanly.
- [ ] Rebuild `HeroSection.tsx` with immediate load cascade on children, clean architectural margin lines, desktop pinned split-aperture exit (`+=620`), and mobile unpinned receding exit + portrait parallax (no manual `ResizeObserver`).

### Task 4: Update `AboutSection.tsx` & Full-Width Mobile Cards in `WorkSection.tsx`
- **Files:** `d:\Portofolio\src\components\AboutSection.tsx`, `d:\Portofolio\src\components\WorkSection.tsx`
- [ ] Drop `telemetryRef` prop in both sections.
- [ ] Replace mobile accordion in `WorkSection.tsx` with 4 full-width editorial case-study showcase cards with shutter Enter, inner `aspect-[16/10]` parallax, and receding Exit.

### Task 5: Build, Restart `4173` Preview, & Live Visual Audit
- [ ] Run `npm test`, `npm run build`, and em-dash scan (`EM_DASH_COUNT=0`).
- [ ] Restart `vite preview --port 4173 --strictPort`, run browser verifier across `1440x900`, `390x844`, and resize transitions verifying `0` console errors, `0` `<canvas>`, mobile visual polish via screenshots, and leave preview daemon running.
