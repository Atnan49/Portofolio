import type { ResolvedTheme } from "./theme";

export type ChamberId = "atrium" | "karya" | "studio" | "kontak";

export interface ChamberMeta {
  id: ChamberId;
  code: string;
  label: string;
  shortLabel: string;
  axisHint: string;
  progress: number;
}

export interface CameraPose {
  position: [number, number, number];
  lookAt: [number, number, number];
}

export const CHAMBERS: readonly ChamberMeta[] = [
  {
    id: "atrium",
    code: "01",
    label: "Inti Atrium",
    shortLabel: "Inti",
    axisHint: "DALAM -> LUAR",
    progress: 0.0,
  },
  {
    id: "karya",
    code: "02",
    label: "Galeri Karya",
    shortLabel: "Karya",
    axisHint: "KIRI -> KANAN",
    progress: 0.25,
  },
  {
    id: "studio",
    code: "03",
    label: "Studio & Stack",
    shortLabel: "Studio",
    axisHint: "LAPISAN DALAM -> LUAR",
    progress: 0.84,
  },
  {
    id: "kontak",
    code: "04",
    label: "Pavilion Kontak",
    shortLabel: "Kontak",
    axisHint: "KELUAR KE RUANG TERBUKA",
    progress: 1.0,
  },
] as const;

export const MONOLITH_X_POSITIONS = [-18, -6, 6, 18] as const;
export const MONOLITH_Z = -4;
export const STUDIO_CENTER_X = 36;
export const PAVILION_CENTER_X = 58;

interface KeyframePose {
  t: number;
  position: [number, number, number];
  lookAt: [number, number, number];
}

// Continuous trajectory:
// 0.00 -> 0.16: Pull straight OUTWARD from deep inside the monolithic Core Atrium (-Z -> +Z)
// 0.16 -> 0.25: Emerge through the outer portal and align to the left entrance of Galeri Karya
// 0.25 -> 0.68: Glide horizontally LEFT -> RIGHT across the 4 project monoliths (-18 -> +18)
// 0.68 -> 0.84: Continue RIGHT into Studio & Outward-Expanding Stack (+36)
// 0.84 -> 1.00: Continue RIGHT and pull further OUTWARD into the Inverted Light Pavilion (+58, z +11.5)
const CAMERA_KEYFRAMES: readonly KeyframePose[] = [
  { t: 0.0,  position: [0, 1.72, -30],  lookAt: [0, 1.65, -36] },
  { t: 0.15, position: [0, 1.82, -10],  lookAt: [0, 1.72, -22] },
  { t: 0.25, position: [-18, 1.9, 6.2], lookAt: [-18, 1.75, MONOLITH_Z] },
  { t: 0.40, position: [-6, 1.9, 6.2],  lookAt: [-6, 1.75, MONOLITH_Z] },
  { t: 0.54, position: [6, 1.9, 6.2],   lookAt: [6, 1.75, MONOLITH_Z] },
  { t: 0.68, position: [18, 1.9, 6.2],  lookAt: [18, 1.75, MONOLITH_Z] },
  { t: 0.84, position: [36, 1.85, 6.8], lookAt: [36, 1.75, MONOLITH_Z] },
  { t: 1.0,  position: [58, 1.88, 11.5], lookAt: [58, 1.75, -2.5] },
];

export const PROJECT_PROGRESS_STOPS = [0.25, 0.4, 0.54, 0.68] as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(t: number): number {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function lerp3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export function sampleGalleryCamera(rawProgress: number): CameraPose {
  const progress = clamp(rawProgress, 0, 1);
  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    const start = CAMERA_KEYFRAMES[i];
    const end = CAMERA_KEYFRAMES[i + 1];
    if (progress <= end.t) {
      const span = end.t - start.t || 1;
      const localT = smoothstep((progress - start.t) / span);
      return {
        position: lerp3(start.position, end.position, localT),
        lookAt: lerp3(start.lookAt, end.lookAt, localT),
      };
    }
  }
  const last = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];
  return {
    position: [...last.position],
    lookAt: [...last.lookAt],
  };
}

export function resolveChamberFromProgress(rawProgress: number): ChamberId {
  const p = clamp(rawProgress, 0, 1);
  if (p < 0.22) return "atrium";
  if (p < 0.74) return "karya";
  if (p < 0.91) return "studio";
  return "kontak";
}

export function getChamberProgress(id: ChamberId): number {
  const found = CHAMBERS.find((c) => c.id === id);
  return found ? found.progress : 0;
}

export function getProjectProgress(index: number): number {
  const safe = clamp(index, 0, PROJECT_PROGRESS_STOPS.length - 1);
  return PROJECT_PROGRESS_STOPS[safe];
}

export function resolveNearestProjectIndex(rawProgress: number): number {
  const p = clamp(rawProgress, 0, 1);
  let bestIndex = 0;
  let bestDist = Infinity;
  for (let i = 0; i < PROJECT_PROGRESS_STOPS.length; i++) {
    const d = Math.abs(p - PROJECT_PROGRESS_STOPS[i]);
    if (d < bestDist) {
      bestDist = d;
      bestIndex = i;
    }
  }
  return bestIndex;
}

export function getMonolithFocusPose(index: number): CameraPose {
  const safe = clamp(index, 0, MONOLITH_X_POSITIONS.length - 1);
  const mx = MONOLITH_X_POSITIONS[safe];
  // Offset slightly right in lookAt so the monolith frames cleanly on the left while the dossier drawer opens on the right.
  return {
    position: [mx + 1.05, 1.82, 1.6],
    lookAt: [mx + 0.95, 1.75, MONOLITH_Z],
  };
}

export function stepProjectIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return ((current + delta) % total + total) % total;
}

export function applyNavigationDelta(currentProgress: number, delta: number): number {
  return clamp(currentProgress + delta, 0, 1);
}

export function resolveHudPolarity(
  siteTheme: ResolvedTheme,
  activeChamber: ChamberId
): ResolvedTheme {
  if (activeChamber === "kontak") {
    return siteTheme === "dark" ? "light" : "dark";
  }
  return siteTheme;
}

export function isWebGLAvailable(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const ctx =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    return Boolean(ctx);
  } catch {
    return false;
  }
}
