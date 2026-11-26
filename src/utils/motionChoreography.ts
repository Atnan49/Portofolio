export const WORK_REEL_SPLIT = 0.82;

export type SectionId = "hero" | "tentang" | "karya" | "kontak";

export interface HeroScrollState {
  phase: "focus" | "exit";
  exitProgress: number;
  interactive: boolean;
}

export interface AboutPhaseState {
  phase: "enter" | "focus" | "exit";
  inkProgress: number;
  shutterExitProgress: number;
}

export interface WorkReelState {
  activeIndex: number;
  reelProgress: number;
  exitProgress: number;
}

export interface SectionOffsetMap {
  tentangTop: number | null;
  karyaTop: number | null;
  kontakTop: number | null;
}

const HERO_HOLD_END = 0.1;
const HERO_INTERACTIVE_CUTOFF = 0.6;

const ABOUT_INK_START = 0.12;
const ABOUT_INK_END = 0.64;
const ABOUT_FOCUS_START = 0.66;
const ABOUT_EXIT_START = 0.78;

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** Maps Hero scroll progress to initial focus hold (0..0.10) and split-aperture exit (0.10..1.00). */
export function resolveHeroScrollState(rawProgress: number): HeroScrollState {
  const p = clamp01(rawProgress);
  const phase: HeroScrollState["phase"] = p <= HERO_HOLD_END ? "focus" : "exit";
  const exitProgress =
    p <= HERO_HOLD_END ? 0 : clamp01((p - HERO_HOLD_END) / (1 - HERO_HOLD_END));

  return {
    phase,
    exitProgress,
    interactive: p <= HERO_INTERACTIVE_CUTOFF,
  };
}

/** Maps About pin scroll progress to word ink illumination, focus hold, and upward shutter exit. */
export function resolveAboutPhaseState(rawProgress: number): AboutPhaseState {
  const p = clamp01(rawProgress);
  const phase: AboutPhaseState["phase"] =
    p < ABOUT_FOCUS_START ? "enter" : p < ABOUT_EXIT_START ? "focus" : "exit";

  return {
    phase,
    inkProgress: clamp01((p - ABOUT_INK_START) / (ABOUT_INK_END - ABOUT_INK_START)),
    shutterExitProgress:
      p <= ABOUT_EXIT_START ? 0 : clamp01((p - ABOUT_EXIT_START) / (1 - ABOUT_EXIT_START)),
  };
}

/** Splits desktop Work pin progress into active project selection (0..0.82) and exit recede. */
export function resolveWorkReelState(rawProgress: number, count: number): WorkReelState {
  const p = clamp01(rawProgress);
  const safeCount = Math.max(1, Math.floor(count));
  const reelProgress = clamp01(p / WORK_REEL_SPLIT);
  const activeIndex =
    p >= WORK_REEL_SPLIT
      ? safeCount - 1
      : Math.min(safeCount - 1, Math.floor(reelProgress * safeCount));
  const exitProgress =
    p <= WORK_REEL_SPLIT ? 0 : clamp01((p - WORK_REEL_SPLIT) / (1 - WORK_REEL_SPLIT));

  return {
    activeIndex,
    reelProgress,
    exitProgress,
  };
}

/** Computes the vertical scrollY inside the Work pin range that centers a clicked project. */
export function resolveWorkProjectScrollTarget(
  pinStart: number,
  pinEnd: number,
  index: number,
  count: number
): number {
  const safeCount = Math.max(1, Math.floor(count));
  const clampedIndex = Math.max(0, Math.min(safeCount - 1, Math.floor(index)));
  return Math.round(
    pinStart + (pinEnd - pinStart) * (((clampedIndex + 0.45) / safeCount) * WORK_REEL_SPLIT)
  );
}

/** Determines which portfolio section owns the upper-middle reading line of the viewport. */
export function resolveActiveSectionFromScroll(
  scrollY: number,
  offsets: SectionOffsetMap,
  viewportHeight: number
): SectionId {
  const probe = scrollY + Math.max(0, viewportHeight) * 0.36;
  if (offsets.kontakTop !== null && probe >= offsets.kontakTop) return "kontak";
  if (offsets.karyaTop !== null && probe >= offsets.karyaTop) return "karya";
  if (offsets.tentangTop !== null && probe >= offsets.tentangTop) return "tentang";
  return "hero";
}
