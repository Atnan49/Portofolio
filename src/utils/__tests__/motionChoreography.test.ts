import { describe, expect, it } from "vitest";
import {
  WORK_REEL_SPLIT,
  clamp01,
  resolveActiveSectionFromScroll,
  resolveAboutPhaseState,
  resolveHeroScrollState,
  resolveWorkProjectScrollTarget,
  resolveWorkReelState,
} from "../motionChoreography";

describe("motionChoreography helpers (Pure Content Choreography)", () => {
  it("clamps inputs cleanly to [0, 1]", () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(0.42)).toBe(0.42);
    expect(clamp01(1.5)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it("resolves Hero focus hold (0..0.10) and split-aperture exit (0.10..1.00)", () => {
    const start = resolveHeroScrollState(0);
    expect(start.phase).toBe("focus");
    expect(start.exitProgress).toBe(0);
    expect(start.interactive).toBe(true);

    const holdEnd = resolveHeroScrollState(0.08);
    expect(holdEnd.phase).toBe("focus");
    expect(holdEnd.exitProgress).toBe(0);
    expect(holdEnd.interactive).toBe(true);

    const exitMid = resolveHeroScrollState(0.55);
    expect(exitMid.phase).toBe("exit");
    expect(exitMid.exitProgress).toBeCloseTo(0.5, 5);
    expect(exitMid.interactive).toBe(true);

    const stillInteractive = resolveHeroScrollState(0.58);
    expect(stillInteractive.phase).toBe("exit");
    expect(stillInteractive.interactive).toBe(true);

    const nonInteractive = resolveHeroScrollState(0.75);
    expect(nonInteractive.phase).toBe("exit");
    expect(nonInteractive.interactive).toBe(false);

    const exitEnd = resolveHeroScrollState(1.0);
    expect(exitEnd.phase).toBe("exit");
    expect(exitEnd.exitProgress).toBe(1);
    expect(exitEnd.interactive).toBe(false);

    expect(resolveHeroScrollState(-0.4)).toEqual(start);
    expect(resolveHeroScrollState(1.6)).toEqual(exitEnd);
  });

  it("resolves About scroll-lit ink enter (0..0.66), focus (0.66..0.78), and shutter exit (0.78..1.00)", () => {
    const start = resolveAboutPhaseState(0);
    expect(start.phase).toBe("enter");
    expect(start.inkProgress).toBe(0);
    expect(start.shutterExitProgress).toBe(0);

    const midInk = resolveAboutPhaseState(0.38);
    expect(midInk.phase).toBe("enter");
    expect(midInk.inkProgress).toBeCloseTo((0.38 - 0.12) / (0.64 - 0.12), 5);

    const focus = resolveAboutPhaseState(0.7);
    expect(focus.phase).toBe("focus");
    expect(focus.inkProgress).toBe(1);
    expect(focus.shutterExitProgress).toBe(0);

    const exitHalf = resolveAboutPhaseState(0.89);
    expect(exitHalf.phase).toBe("exit");
    expect(exitHalf.shutterExitProgress).toBeCloseTo(0.5, 5);
  });

  it("maps Work reel scroll progress across 4 slots and trailing exit", () => {
    expect(WORK_REEL_SPLIT).toBe(0.82);

    expect(resolveWorkReelState(0.0, 4)).toEqual({
      activeIndex: 0,
      reelProgress: 0,
      exitProgress: 0,
    });
    expect(resolveWorkReelState(0.21, 4).activeIndex).toBe(1);
    expect(resolveWorkReelState(0.42, 4).activeIndex).toBe(2);
    expect(resolveWorkReelState(0.62, 4).activeIndex).toBe(3);

    const exitHalf = resolveWorkReelState(0.91, 4);
    expect(exitHalf.activeIndex).toBe(3);
    expect(exitHalf.exitProgress).toBeCloseTo(0.5, 5);
  });

  it("aligns Work film-strip click scroll targets back to their exact index", () => {
    const pinStart = 2000;
    const pinEnd = 4000;

    for (let index = 0; index < 4; index++) {
      const targetY = resolveWorkProjectScrollTarget(pinStart, pinEnd, index, 4);
      const normalized = (targetY - pinStart) / (pinEnd - pinStart);
      expect(resolveWorkReelState(normalized, 4).activeIndex).toBe(index);
    }
  });

  it("resolves active section from scrollY and section offsets", () => {
    const offsets = { tentangTop: 1200, karyaTop: 2200, kontakTop: 4400 };
    const vh = 900;

    expect(resolveActiveSectionFromScroll(0, offsets, vh)).toBe("hero");
    expect(resolveActiveSectionFromScroll(900, offsets, vh)).toBe("tentang");
    expect(resolveActiveSectionFromScroll(1900, offsets, vh)).toBe("karya");
    expect(resolveActiveSectionFromScroll(4100, offsets, vh)).toBe("kontak");
  });
});
