import { useCallback, useEffect, useRef, useState } from "react";
import { SELECTED_PROJECTS } from "./data/portfolio";
import { GalleryCanvas3D } from "./components/GalleryCanvas3D";
import { GalleryHud } from "./components/GalleryHud";
import { ChamberOverlays } from "./components/ChamberOverlays";
import { FlatReadingView } from "./components/FlatReadingView";
import {
  CHAMBERS,
  applyNavigationDelta,
  getChamberProgress,
  getProjectProgress,
  isWebGLAvailable,
  resolveChamberFromProgress,
  resolveHudPolarity,
  resolveNearestProjectIndex,
  stepProjectIndex,
  type ChamberId,
} from "./utils/galleryState";
import {
  applyColorSchemeDocument,
  readStoredScheme,
  resolveEffectiveTheme,
  resolveNextStoredScheme,
  writeStoredScheme,
  type StoredScheme,
} from "./utils/theme";

function isInsideScrollableOrInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest("input, textarea, select, [contenteditable='true']")) return true;
  const scrollable = target.closest("[data-scrollable='true']");
  if (scrollable instanceof HTMLElement && scrollable.scrollHeight > scrollable.clientHeight + 2) {
    return true;
  }
  return false;
}

export default function App() {
  const [storedScheme, setStoredScheme] = useState<StoredScheme>(() => readStoredScheme());
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [webglError, setWebglError] = useState<string | null>(() =>
    isWebGLAvailable() ? null : "WebGL tidak tersedia; menampilkan Mode Baca 2D."
  );
  const [flatMode, setFlatMode] = useState<boolean>(() => !isWebGLAvailable());
  const [sceneLoading, setSceneLoading] = useState<boolean>(() => isWebGLAvailable());
  const [paused, setPaused] = useState<boolean>(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const [progress, setProgress] = useState<number>(0);
  const [focusedProjectIndex, setFocusedProjectIndex] = useState<number | null>(null);
  const [activeStackIndex, setActiveStackIndex] = useState<number>(2);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const siteTheme = resolveEffectiveTheme(storedScheme);
  const activeChamber = resolveChamberFromProgress(progress);
  const hudPolarity = flatMode ? siteTheme : resolveHudPolarity(siteTheme, activeChamber);
  const nearestProjectIndex = resolveNearestProjectIndex(progress);

  useEffect(() => {
    applyColorSchemeDocument(storedScheme);
  }, [storedScheme]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) setPaused(true);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Lock body scroll in 3D spatial mode so wheel/swipe drives Inside-Out -> Left-to-Right seamlessly
  useEffect(() => {
    if (!flatMode) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      return () => {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      };
    }
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
  }, [flatMode]);

  const handleSelectChamber = useCallback(
    (id: ChamberId) => {
      if (flatMode) {
        const map: Record<ChamberId, string> = {
          atrium: "top",
          karya: "flat-karya",
          studio: "flat-studio",
          kontak: "flat-kontak",
        };
        document.getElementById(map[id])?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        return;
      }
      setFocusedProjectIndex(null);
      setProgress(getChamberProgress(id));
    },
    [flatMode, reducedMotion]
  );

  const handleStepChamber = useCallback(
    (delta: -1 | 1) => {
      const idx = Math.max(
        0,
        CHAMBERS.findIndex((c) => c.id === activeChamber)
      );
      const next = Math.min(CHAMBERS.length - 1, Math.max(0, idx + delta));
      handleSelectChamber(CHAMBERS[next].id);
    },
    [activeChamber, handleSelectChamber]
  );

  const handleSelectProject = useCallback((index: number) => {
    setProgress(getProjectProgress(index));
    setFocusedProjectIndex(index);
  }, []);

  const handleMoveToProject = useCallback((index: number) => {
    setProgress(getProjectProgress(index));
  }, []);

  const handleStepProject = useCallback((delta: -1 | 1) => {
    setFocusedProjectIndex((prev) => {
      const next = stepProjectIndex(prev ?? 0, delta, SELECTED_PROJECTS.length);
      setProgress(getProjectProgress(next));
      return next;
    });
  }, []);

  // Wheel, touch swipe, and keyboard controls for Inside-Out -> Left-to-Right camera rail
  useEffect(() => {
    if (flatMode || mobileMenuOpen) return;

    const handleWheel = (event: WheelEvent) => {
      if (isInsideScrollableOrInput(event.target)) return;
      event.preventDefault();
      // Both vertical wheel (deltaY) and horizontal trackpad swipe (deltaX) advance the spatial rail
      const primaryDelta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const step = primaryDelta * 0.00055;
      if (focusedProjectIndex !== null && Math.abs(primaryDelta) > 28) {
        setFocusedProjectIndex(null);
      }
      setProgress((prev) => applyNavigationDelta(prev, step));
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || isInsideScrollableOrInput(event.target)) return;
      touchStartRef.current = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
      };
    };

    const handleTouchMove = (event: TouchEvent) => {
      const start = touchStartRef.current;
      if (!start || event.touches.length !== 1) return;
      const curX = event.touches[0].clientX;
      const curY = event.touches[0].clientY;
      const dx = start.x - curX;
      const dy = start.y - curY;
      const dominant = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
      if (Math.abs(dominant) < 4) return;
      touchStartRef.current = { x: curX, y: curY };
      if (focusedProjectIndex !== null && Math.abs(dominant) > 18) {
        setFocusedProjectIndex(null);
      }
      setProgress((prev) => applyNavigationDelta(prev, dominant * 0.0014));
    };

    const handleTouchEnd = () => {
      touchStartRef.current = null;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isInsideScrollableOrInput(event.target)) return;
      if (event.key === "Escape" && focusedProjectIndex !== null) {
        event.preventDefault();
        setFocusedProjectIndex(null);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        if (focusedProjectIndex !== null) {
          handleStepProject(1);
        } else {
          setProgress((prev) => applyNavigationDelta(prev, 0.14));
        }
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        if (focusedProjectIndex !== null) {
          handleStepProject(-1);
        } else {
          setProgress((prev) => applyNavigationDelta(prev, -0.14));
        }
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [flatMode, mobileMenuOpen, focusedProjectIndex, handleStepProject]);

  const handleToggleTheme = useCallback(() => {
    const next = resolveNextStoredScheme(siteTheme);
    const commit = () => {
      writeStoredScheme(next);
      setStoredScheme(next);
      applyColorSchemeDocument(next);
    };
    const docWithTransition = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (typeof docWithTransition.startViewTransition === "function" && !reducedMotion) {
      docWithTransition.startViewTransition(commit);
    } else {
      commit();
    }
  }, [siteTheme, reducedMotion]);

  const handleCanvasReady = useCallback(() => {
    setSceneLoading(false);
  }, []);

  const handleWebGLError = useCallback((reason: string) => {
    setWebglError(reason);
    setSceneLoading(false);
    setFlatMode(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] text-[#F5F5F2] dark:bg-[#080808] dark:text-[#F5F5F2]">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[2px] focus:bg-[#F5F5F2] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#080808]"
      >
        Lewati ke konten utama
      </a>

      <GalleryHud
        activeChamber={activeChamber}
        progress={progress}
        siteTheme={siteTheme}
        hudPolarity={hudPolarity}
        flatMode={flatMode}
        webglUnavailable={Boolean(webglError)}
        paused={paused}
        mobileMenuOpen={mobileMenuOpen}
        onSelectChamber={handleSelectChamber}
        onStepChamber={handleStepChamber}
        onToggleTheme={handleToggleTheme}
        onToggleFlatMode={() => setFlatMode((prev) => !prev)}
        onTogglePaused={() => setPaused((prev) => !prev)}
        onResetOrbit={() => setResetSignal((prev) => prev + 1)}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
      />

      {flatMode ? (
        <FlatReadingView
          theme={siteTheme}
          webglError={webglError}
          onReturn3D={() => setFlatMode(false)}
        />
      ) : (
        <>
          <GalleryCanvas3D
            progress={progress}
            theme={siteTheme}
            paused={paused}
            reducedMotion={reducedMotion}
            focusedProjectIndex={focusedProjectIndex}
            activeStackIndex={activeStackIndex}
            resetSignal={resetSignal}
            onSelectProject={handleSelectProject}
            onSelectStack={setActiveStackIndex}
            onReady={handleCanvasReady}
            onWebGLError={handleWebGLError}
          />
          <ChamberOverlays
            activeChamber={activeChamber}
            nearestProjectIndex={nearestProjectIndex}
            focusedProjectIndex={focusedProjectIndex}
            activeStackIndex={activeStackIndex}
            hudPolarity={hudPolarity}
            sceneLoading={sceneLoading}
            onEnterGallery={() => handleSelectChamber("karya")}
            onJumpContact={() => handleSelectChamber("kontak")}
            onReturnCore={() => handleSelectChamber("atrium")}
            onSelectProject={handleMoveToProject}
            onFocusProject={setFocusedProjectIndex}
            onStepProject={handleStepProject}
            onSelectStack={setActiveStackIndex}
          />
        </>
      )}
    </div>
  );
}
