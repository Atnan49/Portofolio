import { describe, expect, it } from "vitest";
import {
  CHAMBERS,
  MONOLITH_X_POSITIONS,
  applyNavigationDelta,
  getChamberProgress,
  getMonolithFocusPose,
  resolveChamberFromProgress,
  resolveHudPolarity,
  resolveNearestProjectIndex,
  sampleGalleryCamera,
  stepProjectIndex,
} from "../galleryState";

describe("galleryState Inside-Out and Left-to-Right trajectory", () => {
  it("defines 4 chambers in exact spatial sequence", () => {
    expect(CHAMBERS.map((c) => c.id)).toEqual(["atrium", "karya", "studio", "kontak"]);
    expect(MONOLITH_X_POSITIONS).toEqual([-18, -6, 6, 18]);
  });

  it("moves from deep inside outward along +Z during Phase 01 (0.00 -> 0.25)", () => {
    const inside = sampleGalleryCamera(0);
    const midPortal = sampleGalleryCamera(0.12);
    const emerged = sampleGalleryCamera(0.25);

    expect(inside.position[2]).toBeLessThan(-25);
    expect(midPortal.position[2]).toBeGreaterThan(inside.position[2]);
    expect(emerged.position[2]).toBeGreaterThan(midPortal.position[2]);
    expect(emerged.position[2]).toBeGreaterThan(0);
    // Never vertical top-to-bottom scrolling along Y
    expect(Math.abs(emerged.position[1] - inside.position[1])).toBeLessThan(0.5);
  });

  it("pans horizontally from left to right along +X across Karya, Studio, and Kontak (0.25 -> 1.00)", () => {
    const leftEntry = sampleGalleryCamera(0.25);
    const midKarya = sampleGalleryCamera(0.47);
    const rightKarya = sampleGalleryCamera(0.68);
    const studio = sampleGalleryCamera(0.84);
    const kontak = sampleGalleryCamera(1.0);

    expect(leftEntry.position[0]).toBeCloseTo(-18, 0);
    expect(midKarya.position[0]).toBeGreaterThan(leftEntry.position[0]);
    expect(rightKarya.position[0]).toBeCloseTo(18, 0);
    expect(studio.position[0]).toBeCloseTo(36, 0);
    expect(kontak.position[0]).toBeCloseTo(58, 0);
    // Final pavilion pulls further outward along +Z into the open chamber
    expect(kontak.position[2]).toBeGreaterThan(studio.position[2]);
  });

  it("resolves active chamber accurately from progress", () => {
    expect(resolveChamberFromProgress(0)).toBe("atrium");
    expect(resolveChamberFromProgress(0.2)).toBe("atrium");
    expect(resolveChamberFromProgress(0.28)).toBe("karya");
    expect(resolveChamberFromProgress(0.65)).toBe("karya");
    expect(resolveChamberFromProgress(0.76)).toBe("studio");
    expect(resolveChamberFromProgress(0.92)).toBe("kontak");
    expect(getChamberProgress("atrium")).toBe(0);
    expect(getChamberProgress("kontak")).toBe(1);
  });

  it("computes focused monolith zoom pose aligned with each project monolith", () => {
    const pose0 = getMonolithFocusPose(0);
    const pose3 = getMonolithFocusPose(3);

    expect(pose0.lookAt[0]).toBeGreaterThan(MONOLITH_X_POSITIONS[0] - 2);
    expect(pose0.position[2]).toBeLessThan(3);
    expect(pose3.lookAt[0]).toBeGreaterThan(pose0.lookAt[0]);
  });

  it("cycles project index and maps camera progress to nearest monolith", () => {
    expect(stepProjectIndex(0, -1, 4)).toBe(3);
    expect(stepProjectIndex(3, 1, 4)).toBe(0);
    expect(stepProjectIndex(1, 1, 4)).toBe(2);
    expect(resolveNearestProjectIndex(0.25)).toBe(0);
    expect(resolveNearestProjectIndex(0.40)).toBe(1);
    expect(resolveNearestProjectIndex(0.55)).toBe(2);
    expect(resolveNearestProjectIndex(0.68)).toBe(3);
  });

  it("clamps navigation deltas and flips HUD polarity in Pavilion Kontak", () => {
    expect(applyNavigationDelta(0.02, -0.5)).toBe(0);
    expect(applyNavigationDelta(0.95, 0.5)).toBe(1);
    expect(applyNavigationDelta(0.5, 0.1)).toBeCloseTo(0.6, 5);

    expect(resolveHudPolarity("dark", "atrium")).toBe("dark");
    expect(resolveHudPolarity("dark", "kontak")).toBe("light");
    expect(resolveHudPolarity("light", "studio")).toBe("light");
    expect(resolveHudPolarity("light", "kontak")).toBe("dark");
  });
});
