import { useCallback, useEffect, useState } from "react";
import { ScrollTrigger } from "./lib/gsap";
import { ScrollProgress } from "./components/ScrollProgress";
import { Header } from "./components/Header";
import { MobileMenuDialog } from "./components/MobileMenuDialog";
import { HeroSection } from "./components/HeroSection";
import { AboutSection } from "./components/AboutSection";
import { WorkSection } from "./components/WorkSection";
import { ContactSection } from "./components/ContactSection";
import {
  resolveActiveSectionFromScroll,
  type SectionId,
} from "./utils/motionChoreography";
import {
  applyColorSchemeDocument,
  getSystemTheme,
  readStoredScheme,
  resolveEffectiveTheme,
  resolveNextStoredScheme,
  writeStoredScheme,
  type ResolvedTheme,
  type StoredScheme,
} from "./utils/theme";

export default function App() {
  const [storedScheme, setStoredScheme] = useState<StoredScheme>(() => readStoredScheme());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("hero");
  const [headerCompact, setHeaderCompact] = useState(false);

  const resolvedTheme = resolveEffectiveTheme(storedScheme, systemTheme);
  const overDarkStage = resolvedTheme === "dark" || activeSection === "kontak";

  useEffect(() => {
    applyColorSchemeDocument(storedScheme, systemTheme);
  }, [storedScheme, systemTheme]);

  useEffect(() => {
    let active = true;
    const syncScrollNav = () => {
      const scrollY = window.scrollY;
      const viewportH = window.innerHeight || 900;
      setHeaderCompact(scrollY > 48);

      const tentangEl = document.getElementById("tentang");
      const karyaEl = document.getElementById("karya");
      const kontakEl = document.getElementById("kontak");

      const aboutPin = ScrollTrigger.getById("about-stage-pin");
      const workPin = ScrollTrigger.getById("work-reel-pin");

      const tentangDocTop = tentangEl
        ? tentangEl.getBoundingClientRect().top + scrollY
        : null;
      const karyaDocTop = karyaEl
        ? karyaEl.getBoundingClientRect().top + scrollY
        : null;
      const kontakDocTop = kontakEl
        ? kontakEl.getBoundingClientRect().top + scrollY
        : null;

      setActiveSection(
        resolveActiveSectionFromScroll(
          scrollY,
          {
            tentangTop: aboutPin ? aboutPin.start : tentangDocTop,
            karyaTop: workPin ? workPin.start : karyaDocTop,
            kontakTop: kontakDocTop,
          },
          viewportH
        )
      );
    };

    document.fonts?.ready.then(() => {
      if (active) {
        ScrollTrigger.refresh();
        syncScrollNav();
      }
    });

    const rafId = requestAnimationFrame(syncScrollNav);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "color-scheme") {
        setStoredScheme(readStoredScheme());
      }
    };

    window.addEventListener("scroll", syncScrollNav, { passive: true });
    window.addEventListener("resize", syncScrollNav, { passive: true });
    ScrollTrigger.addEventListener("refresh", syncScrollNav);
    media.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncScrollNav);
      window.removeEventListener("resize", syncScrollNav);
      ScrollTrigger.removeEventListener("refresh", syncScrollNav);
      media.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const handleToggleTheme = useCallback(() => {
    const nextStored = resolveNextStoredScheme(resolvedTheme, systemTheme);
    const commit = () => {
      writeStoredScheme(nextStored);
      setStoredScheme(nextStored);
      applyColorSchemeDocument(nextStored, systemTheme);
    };

    const docWithTransition = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof docWithTransition.startViewTransition === "function" && !reduceMotion) {
      docWithTransition.startViewTransition(commit);
    } else {
      commit();
    }
  }, [resolvedTheme, systemTheme]);

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-[#FAFAFA]">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-[#0A0A0A] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#FAFAFA] dark:focus:bg-[#FAFAFA] dark:focus:text-[#0A0A0A]"
      >
        Lewati ke konten utama
      </a>

      <ScrollProgress overDarkStage={overDarkStage} />

      <Header
        resolvedTheme={resolvedTheme}
        activeSection={activeSection}
        overDarkStage={overDarkStage}
        compact={headerCompact}
        onToggleTheme={handleToggleTheme}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <MobileMenuDialog
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <main id="main-content" className="relative">
        <HeroSection />
        <AboutSection />
        <WorkSection />
        <ContactSection />
      </main>
    </div>
  );
}
