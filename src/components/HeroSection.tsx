import { useEffect, useRef, useState } from "react";
import { PORTFOLIO_PROFILE } from "../data/portfolio";
import { gsap, scrollToPortfolioAnchor, useGSAP } from "../lib/gsap";
import { useAnimeTilt3D } from "../lib/useAnimeTilt3D";
import { resolveHeroScrollState } from "../utils/motionChoreography";

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const heroLeftRef = useRef<HTMLDivElement>(null);
  const heroRightRef = useRef<HTMLDivElement>(null);
  const stage3dRef = useRef<HTMLDivElement>(null);
  const plane3dRef = useRef<HTMLDivElement>(null);
  const backdrop3dRef = useRef<HTMLDivElement>(null);
  const heroProgressRef = useRef(0);

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useAnimeTilt3D({
    stageRef: stage3dRef,
    planeRef: plane3dRef,
    backdropRef: backdrop3dRef,
    maxTilt: 5.5,
    backdropShift: 10,
  });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Immediate mount entrance animating inner children only (isolated from parent scroll exit)
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".js-hero-line",
          { yPercent: 112, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.82,
            stagger: 0.08,
            ease: "expo.out",
          }
        );

        gsap.fromTo(
          ".js-hero-rule",
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.7, delay: 0.25, ease: "expo.out" }
        );

        gsap.fromTo(
          ".js-hero-portrait-frame",
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.9,
            delay: 0.12,
            ease: "expo.out",
            clearProps: "clipPath",
          }
        );

        gsap.fromTo(
          ".js-hero-portrait-img",
          { scale: 1.14 },
          { scale: 1, duration: 1.05, delay: 0.12, ease: "expo.out" }
        );

        gsap.fromTo(
          ".js-hero-meta-bar",
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.65, delay: 0.45, ease: "power3.out" }
        );

        gsap.fromTo(
          ".js-hero-hint-btn",
          { opacity: 0, y: 10 },
          { opacity: 0.85, y: 0, duration: 0.5, delay: 0.55, ease: "power3.out" }
        );
      });

      // Desktop pinned Hold -> Split-Aperture Exit
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const sectionEl = sectionRef.current;
        const leftEl = heroLeftRef.current;
        const rightEl = heroRightRef.current;
        if (!sectionEl || !leftEl || !rightEl) return;

        const scrollTl = gsap.timeline({
          scrollTrigger: {
            id: "hero-stage-pin",
            trigger: sectionEl,
            start: "top top",
            end: "+=620",
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            onUpdate: (self) => {
              heroProgressRef.current = self.progress;
              const interactive = resolveHeroScrollState(self.progress).interactive
                ? "auto"
                : "none";
              leftEl.style.pointerEvents = interactive;
              rightEl.style.pointerEvents = interactive;
            },
          },
        });

        scrollTl
          .to({}, { duration: 0.1 }, 0)
          .fromTo(
            ".js-hero-hint-wrap",
            { opacity: 1, y: 0 },
            {
              opacity: 0,
              y: 12,
              duration: 0.25,
              ease: "power2.out",
              immediateRender: false,
            },
            0.05
          )
          .fromTo(
            ".js-hero-crosshair",
            { opacity: 0.08, scale: 1 },
            {
              opacity: 0,
              scale: 1.12,
              duration: 0.75,
              ease: "power2.in",
              immediateRender: false,
            },
            0.1
          )
          .fromTo(
            leftEl,
            { xPercent: 0, y: 0, scale: 1, opacity: 1 },
            {
              xPercent: -38,
              y: -28,
              scale: 0.94,
              opacity: 0,
              duration: 0.9,
              ease: "power2.in",
              immediateRender: false,
            },
            0.1
          )
          .fromTo(
            rightEl,
            { xPercent: 0, y: 0, scale: 1, opacity: 1 },
            {
              xPercent: 42,
              y: -28,
              scale: 0.94,
              opacity: 0,
              duration: 0.9,
              ease: "power2.in",
              immediateRender: false,
            },
            0.1
          );
      });

      // Mobile & Tablet unpinned smooth recede + portrait parallax
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        const sectionEl = sectionRef.current;
        if (!sectionEl) return;

        gsap.fromTo(
          ".js-hero-mobile-wrap",
          { y: 0, scale: 1, opacity: 1 },
          {
            y: -36,
            scale: 0.93,
            opacity: 0.15,
            ease: "power2.in",
            immediateRender: false,
            scrollTrigger: {
              trigger: sectionEl,
              start: "bottom 78%",
              end: "bottom 5%",
              scrub: 0.45,
            },
          }
        );

        gsap.fromTo(
          ".js-hero-portrait-parallax",
          { yPercent: -4 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: sectionEl,
              start: "top top",
              end: "bottom top",
              scrub: 0.45,
            },
          }
        );
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  useEffect(() => {
    if (!reducedMotion) return;
    if (heroLeftRef.current) {
      heroLeftRef.current.style.opacity = "1";
      heroLeftRef.current.style.pointerEvents = "auto";
    }
    if (heroRightRef.current) {
      heroRightRef.current.style.opacity = "1";
      heroRightRef.current.style.pointerEvents = "auto";
    }
  }, [reducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-svh w-full overflow-hidden bg-transparent text-[#0A0A0A] dark:text-[#FAFAFA]"
    >
      {/* Architectural margin lines & corner crop-marks motif */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-20 bottom-6 z-[1] hidden lg:block"
      >
        <span className="absolute top-0 left-0 h-3 w-3 border-t border-l border-[#0A0A0A]/25 dark:border-[#FAFAFA]/25" />
        <span className="absolute top-0 right-0 h-3 w-3 border-t border-r border-[#0A0A0A]/25 dark:border-[#FAFAFA]/25" />
        <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[#0A0A0A]/25 dark:border-[#FAFAFA]/25" />
        <span className="absolute right-0 bottom-0 h-3 w-3 border-r border-b border-[#0A0A0A]/25 dark:border-[#FAFAFA]/25" />
        <div className="js-hero-crosshair pointer-events-none absolute inset-0 opacity-[0.08]">
          <div className="absolute inset-y-6 left-1/2 w-px bg-[#0A0A0A] dark:bg-[#FAFAFA]" />
          <div className="absolute inset-x-12 top-1/2 h-px bg-[#0A0A0A] dark:bg-[#FAFAFA]" />
        </div>
      </div>

      {/* Panggung Depan Hero Tanpa Kotak */}
      <div
        onFocusCapture={() => {
          if (reducedMotion || !sectionRef.current) return;
          if (window.innerWidth >= 1024 && heroProgressRef.current > 0.6) {
            scrollToPortfolioAnchor("#hero");
            return;
          }
          if (window.innerWidth < 1024 && sectionRef.current.getBoundingClientRect().bottom < 120) {
            scrollToPortfolioAnchor("#hero");
          }
        }}
        className="js-hero-mobile-wrap relative z-10 mx-auto grid min-h-svh max-w-[1440px] grid-cols-1 items-center gap-8 px-5 pt-24 pb-12 will-change-transform md:px-10 lg:grid-cols-12 lg:gap-10 lg:px-16 lg:pb-14"
      >
        <div
          ref={heroLeftRef}
          className="js-hero-left relative flex flex-col gap-5 lg:col-span-7"
        >
          <div className="overflow-hidden">
            <div className="js-hero-line flex items-center gap-3 text-xs font-bold tracking-[0.16em] uppercase text-[#525252] dark:text-[#A3A3A3]">
              <span>01 // REKAYASA PERANGKAT LUNAK</span>
              <span aria-hidden="true" className="h-px w-8 bg-current opacity-45" />
            </div>
          </div>

          <h1 className="font-serif text-[2.35rem] leading-[1.02] font-bold tracking-tight sm:text-6xl lg:text-[4.85rem] xl:text-[5.4rem] lg:leading-[0.96]">
            <span className="block overflow-hidden pb-1">
              <span className="js-hero-line block">Atnan Septian</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="js-hero-line block">Wijanarko</span>
            </span>
          </h1>

          <div className="overflow-hidden">
            <p className="js-hero-line font-serif text-xl leading-[1.3] italic text-[#525252] sm:text-2xl lg:text-[1.75rem] dark:text-[#D4D4D4]">
              {PORTFOLIO_PROFILE.role}
            </p>
          </div>

          <div
            aria-hidden="true"
            className="js-hero-rule h-px w-16 bg-[#0A0A0A] dark:bg-[#FAFAFA]"
          />

          <div className="overflow-hidden">
            <p className="js-hero-line max-w-xl text-base leading-[1.7] text-[#525252] md:text-lg dark:text-[#A3A3A3]">
              {PORTFOLIO_PROFILE.heroIntro}
            </p>
          </div>

          <div className="overflow-hidden pt-2">
            <div className="js-hero-line flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <a
                href="#karya"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToPortfolioAnchor("#karya");
                }}
                className="inline-flex min-h-12 items-center justify-center rounded-[2px] bg-[#0A0A0A] px-7 py-3 text-[15px] font-bold text-[#FAFAFA] transition-colors duration-150 hover:bg-[#262626] dark:bg-[#FAFAFA] dark:text-[#0A0A0A] dark:hover:bg-[#D4D4D4]"
              >
                Lihat Karya Pilihan
              </a>

              <a
                href="#kontak"
                onClick={(event) => {
                  event.preventDefault();
                  scrollToPortfolioAnchor("#kontak");
                }}
                className="inline-flex min-h-12 items-center justify-center rounded-[2px] border border-[#737373] px-5 py-3 text-[15px] font-semibold text-[#0A0A0A] transition-colors duration-150 hover:bg-[#0A0A0A] hover:text-[#FAFAFA] sm:rounded-none sm:border-0 sm:border-b sm:border-current sm:px-1 sm:hover:bg-transparent sm:hover:text-[#525252] dark:text-[#FAFAFA] dark:hover:bg-[#FAFAFA] dark:hover:text-[#0A0A0A] sm:dark:hover:bg-transparent sm:dark:hover:text-[#D4D4D4]"
              >
                Hubungi Saya
              </a>
            </div>
          </div>
        </div>

        <div
          ref={heroRightRef}
          className="js-hero-right mx-auto flex w-full max-w-[320px] flex-col gap-3 sm:max-w-[360px] lg:col-span-5 lg:mr-0 lg:max-w-[390px] lg:justify-self-end"
        >
          <div className="js-hero-portrait-parallax w-full">
            <div ref={stage3dRef} className="w-full [perspective:1100px]">
              <div
                ref={plane3dRef}
                className="relative w-full [transform-style:preserve-3d]"
              >
                <div
                  ref={backdrop3dRef}
                  aria-hidden="true"
                  style={{ transform: "translateZ(-24px)" }}
                  className="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[2px] border border-[#0A0A0A]/25 dark:border-[#FAFAFA]/25"
                />

                <div
                  style={{ transform: "translateZ(18px)" }}
                  className="js-hero-portrait-frame aspect-[4/5] overflow-hidden rounded-[2px] border border-[#D4D4D4] bg-[#141414] lg:aspect-auto dark:border-[#262626]"
                >
                  <img
                    src={PORTFOLIO_PROFILE.portraitSrc}
                    alt={PORTFOLIO_PROFILE.portraitAlt}
                    width={PORTFOLIO_PROFILE.portraitWidth}
                    height={PORTFOLIO_PROFILE.portraitHeight}
                    fetchPriority="high"
                    decoding="async"
                    className="js-hero-portrait-img block h-full w-full object-cover object-top lg:max-h-[56svh]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="js-hero-meta-bar flex items-center justify-between text-[11px] font-bold tracking-[0.16em] uppercase text-[#525252] dark:text-[#A3A3A3]"
          >
            <span>UMS / SURAKARTA</span>
            <span>2024</span>
          </div>
        </div>
      </div>

      {!reducedMotion && (
        <div className="js-hero-hint-wrap pointer-events-none absolute inset-x-0 bottom-5 z-20 hidden justify-center lg:flex">
          <button
            type="button"
            onClick={() => scrollToPortfolioAnchor("#tentang")}
            className="js-hero-hint-btn pointer-events-auto inline-flex min-h-11 flex-col items-center gap-2 px-4 py-1 text-xs font-semibold tracking-[0.16em] uppercase text-[#525252] transition-colors duration-150 hover:text-[#0A0A0A] dark:text-[#A3A3A3] dark:hover:text-[#FAFAFA]"
          >
            <span>Gulir ke bawah</span>
            <span aria-hidden="true" className="block h-5 w-px bg-current opacity-55" />
          </button>
        </div>
      )}
    </section>
  );
}
