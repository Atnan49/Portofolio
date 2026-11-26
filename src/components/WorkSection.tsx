import { useCallback, useEffect, useRef, useState } from "react";
import { animate, createSpring } from "animejs";
import { SELECTED_PROJECTS, type ProjectItem } from "../data/portfolio";
import {
  Flip,
  ScrollTrigger,
  createScrubbedEnterBlock,
  gsap,
  useGSAP,
} from "../lib/gsap";
import { useAnimeTilt3D } from "../lib/useAnimeTilt3D";
import {
  WORK_REEL_SPLIT,
  resolveWorkProjectScrollTarget,
  resolveWorkReelState,
} from "../utils/motionChoreography";

function RoleBadge({ role }: { role?: string }) {
  if (!role) return null;
  return (
    <span className="rounded-[2px] border border-[#0A0A0A]/30 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#0A0A0A] dark:border-[#FAFAFA]/30 dark:text-[#FAFAFA]">
      {role}
    </span>
  );
}

function useIsDesktopLg(): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(min-width: 1024px)").matches
      : true
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

interface OutgoingSlide {
  project: ProjectItem;
  dir: 1 | -1;
  key: number;
}

export function WorkSection() {
  const [activeId, setActiveId] = useState<string>(SELECTED_PROJECTS[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [outgoingSlide, setOutgoingSlide] = useState<OutgoingSlide | null>(null);
  const isDesktop = useIsDesktopLg();

  const containerRef = useRef<HTMLElement>(null);
  const stage3dRef = useRef<HTMLDivElement>(null);
  const card3dRef = useRef<HTMLDivElement>(null);
  const wireframe3dRef = useRef<HTMLDivElement>(null);
  const detailPanelRef = useRef<HTMLDivElement>(null);
  const reelFillRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const activeIdRef = useRef<string>(activeId);
  const switchPendingRef = useRef(false);
  const switchDirRef = useRef<1 | -1>(1);
  const isProgrammaticScrollRef = useRef(false);
  const programmaticTimerRef = useRef<number | null>(null);
  const outgoingTimerRef = useRef<number | null>(null);

  activeIdRef.current = activeId;

  const activeIndexRaw = SELECTED_PROJECTS.findIndex((item) => item.id === activeId);
  const activeIndex = activeIndexRaw >= 0 ? activeIndexRaw : 0;
  const activeProject = SELECTED_PROJECTS[activeIndex];

  useEffect(() => {
    return () => {
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
      if (outgoingTimerRef.current !== null) {
        window.clearTimeout(outgoingTimerRef.current);
      }
    };
  }, []);

  useAnimeTilt3D({
    stageRef: stage3dRef,
    planeRef: card3dRef,
    backdropRef: wireframe3dRef,
    enabled: isDesktop,
    maxTilt: 6,
    backdropShift: 12,
  });

  const applyProjectSwitch = useCallback(
    (nextId: string) => {
      if (!isDesktop) return;
      const prevId = activeIdRef.current;
      if (nextId === prevId) return;

      const reduceMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const prevIdx = Math.max(
        0,
        SELECTED_PROJECTS.findIndex((item) => item.id === prevId)
      );
      const nextIdx = Math.max(
        0,
        SELECTED_PROJECTS.findIndex((item) => item.id === nextId)
      );
      const dir: 1 | -1 = nextIdx >= prevIdx ? 1 : -1;
      switchDirRef.current = dir;

      if (!reduceMotion && containerRef.current) {
        flipStateRef.current = Flip.getState(
          containerRef.current.querySelectorAll("[data-flip-id='work-active-bg']")
        );
        switchPendingRef.current = true;

        const prevProject = SELECTED_PROJECTS[prevIdx];
        if (prevProject) {
          if (outgoingTimerRef.current !== null) {
            window.clearTimeout(outgoingTimerRef.current);
          }
          setOutgoingSlide({ project: prevProject, dir, key: Date.now() });
          outgoingTimerRef.current = window.setTimeout(() => {
            setOutgoingSlide(null);
          }, 720);
        }
      }

      activeIdRef.current = nextId;
      setActiveId(nextId);
    },
    [isDesktop]
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const sectionEl = containerRef.current;
        if (!sectionEl) return;

        if (isDesktop) {
          createScrubbedEnterBlock(".js-work-header", {
            trigger: sectionEl,
            start: "top 90%",
            end: "top 34%",
            y: 26,
            scale: 1,
          });

          createScrubbedEnterBlock(".js-work-main-grid", {
            trigger: sectionEl,
            start: "top 88%",
            end: "top 22%",
            y: 44,
            scale: 0.94,
          });

          createScrubbedEnterBlock(".js-work-strip", {
            trigger: sectionEl,
            start: "top 84%",
            end: "top 20%",
            y: 28,
            scale: 0.98,
          });

          const reelTl = gsap.timeline({
            scrollTrigger: {
              id: "work-reel-pin",
              trigger: sectionEl,
              start: "top top",
              end: "+=2000",
              pin: true,
              scrub: 0.55,
              anticipatePin: 1,
              onUpdate: (self) => {
                const reel = resolveWorkReelState(self.progress, SELECTED_PROJECTS.length);
                if (reelFillRef.current) {
                  reelFillRef.current.style.transform = `scaleX(${reel.reelProgress.toFixed(4)})`;
                }
                if (!isProgrammaticScrollRef.current) {
                  const nextProject = SELECTED_PROJECTS[reel.activeIndex];
                  if (nextProject && nextProject.id !== activeIdRef.current) {
                    // Jangan pakai contextSafe di sini: callback ini berjalan di dalam context matchMedia,
                    // dan contextSafe akan memasukkan context induk ke context anak (siklus -> stack overflow saat revert).
                    applyProjectSwitch(nextProject.id);
                  }
                }
              },
            },
          });

          reelTl
            .to({}, { duration: WORK_REEL_SPLIT }, 0)
            .fromTo(
              ".js-work-scene",
              { y: 0, scale: 1, opacity: 1 },
              {
                y: -48,
                scale: 0.86,
                opacity: 0,
                duration: 1 - WORK_REEL_SPLIT,
                ease: "power2.in",
                immediateRender: false,
              },
              WORK_REEL_SPLIT
            );
        } else {
          createScrubbedEnterBlock(".js-work-header", {
            trigger: sectionEl,
            start: "top 88%",
            end: "top 52%",
            y: 24,
            scale: 1,
          });

          gsap.utils.toArray<HTMLElement>(".js-work-mobile-card").forEach((card) => {
            gsap.fromTo(
              card,
              {
                y: 44,
                scale: 0.94,
                opacity: 0,
                clipPath: "inset(10% 3% 10% 3% round 4px)",
              },
              {
                y: 0,
                scale: 1,
                opacity: 1,
                clipPath: "inset(0% 0% 0% 0% round 4px)",
                ease: "power2.out",
                scrollTrigger: {
                  trigger: card,
                  start: "top 92%",
                  end: "top 58%",
                  scrub: 0.45,
                },
              }
            );

            const img = card.querySelector<HTMLElement>(".js-work-mobile-img");
            if (img) {
              gsap.fromTo(
                img,
                { yPercent: -7, scale: 1.12 },
                {
                  yPercent: 7,
                  scale: 1.12,
                  ease: "none",
                  scrollTrigger: {
                    trigger: card,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 0.45,
                  },
                }
              );
            }

            const inner = card.querySelector<HTMLElement>(".js-work-mobile-inner");
            if (inner) {
              gsap.fromTo(
                inner,
                { y: 0, scale: 1, opacity: 1 },
                {
                  y: -36,
                  scale: 0.93,
                  opacity: 0.16,
                  ease: "power2.in",
                  immediateRender: false,
                  scrollTrigger: {
                    trigger: card,
                    start: "bottom 28%",
                    end: "bottom 2%",
                    scrub: 0.45,
                  },
                }
              );
            }
          });
        }
      });

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [isDesktop, applyProjectSwitch], revertOnUpdate: true }
  );

  useGSAP(
    () => {
      const state = flipStateRef.current;
      const shouldAnimate = switchPendingRef.current;
      flipStateRef.current = null;
      switchPendingRef.current = false;

      if (!isDesktop || (!state && !shouldAnimate)) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setOutgoingSlide(null);
        return;
      }

      const flipTargets = containerRef.current?.querySelectorAll("[data-flip-id]");
      if (state && flipTargets && flipTargets.length > 0) {
        Flip.from(state, {
          targets: flipTargets,
          duration: 0.52,
          ease: "expo.out",
          absolute: true,
          nested: true,
        });
      }

      const dir = switchDirRef.current;

      if (card3dRef.current) {
        animate(card3dRef.current, {
          rotateY: [-6 * dir, 0],
          rotateX: [3, 0],
          duration: 760,
          ease: createSpring({ stiffness: 170, damping: 20 }),
        });
      }

      const outgoingEl = containerRef.current?.querySelector<HTMLElement>(
        ".js-work-outgoing-img"
      );
      if (outgoingEl) {
        gsap.fromTo(
          outgoingEl,
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1, opacity: 1 },
          {
            clipPath: dir > 0 ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)",
            scale: 0.82,
            opacity: 0.15,
            duration: 0.6,
            ease: "expo.inOut",
            overwrite: true,
            onComplete: () => setOutgoingSlide(null),
          }
        );
      }

      const incomingEl = containerRef.current?.querySelector<HTMLElement>(
        ".js-work-incoming-img"
      );
      if (incomingEl) {
        gsap.fromTo(
          incomingEl,
          {
            clipPath: dir > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.68,
            ease: "expo.out",
            clearProps: "clipPath",
            overwrite: true,
          }
        );

        const inImg = incomingEl.querySelector("img");
        if (inImg) {
          gsap.fromTo(
            inImg,
            { scale: 1.16, yPercent: 12 * dir },
            {
              scale: 1,
              yPercent: 0,
              duration: 0.68,
              ease: "expo.out",
              overwrite: true,
            }
          );
        }
      }

      const detailItems = detailPanelRef.current?.querySelectorAll(".js-detail-item");
      if (detailItems && detailItems.length > 0) {
        gsap.fromTo(
          detailItems,
          { y: 24 * dir, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.05,
            ease: "expo.out",
            overwrite: true,
          }
        );
      }
    },
    { scope: containerRef, dependencies: [activeId, isDesktop] }
  );

  const handleDesktopCardClick = (id: string, index: number) => {
    applyProjectSwitch(id);

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const workPin = ScrollTrigger.getById("work-reel-pin");
    if (workPin && !reduceMotion) {
      isProgrammaticScrollRef.current = true;
      if (programmaticTimerRef.current !== null) {
        window.clearTimeout(programmaticTimerRef.current);
      }
      programmaticTimerRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 650);

      const targetY = resolveWorkProjectScrollTarget(
        workPin.start,
        workPin.end,
        index,
        SELECTED_PROJECTS.length
      );
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  return (
    <section
      id="karya"
      ref={containerRef}
      onFocusCapture={() => {
        if (
          typeof window === "undefined" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
          !isDesktop
        ) {
          return;
        }
        const workPin = ScrollTrigger.getById("work-reel-pin");
        if (
          workPin &&
          (workPin.progress > WORK_REEL_SPLIT + 0.02 || window.scrollY < workPin.start - 180)
        ) {
          const targetY = resolveWorkProjectScrollTarget(
            workPin.start,
            workPin.end,
            activeIndex,
            SELECTED_PROJECTS.length
          );
          window.scrollTo({ top: targetY, behavior: "smooth" });
        }
      }}
      className={`relative z-10 overflow-x-clip bg-[#F7F7F5] text-[#0A0A0A] dark:bg-[#0A0A0A] dark:text-[#FAFAFA] ${
        isDesktop ? "lg:h-svh lg:overflow-hidden" : ""
      }`}
    >
      <div
        className={`js-work-scene mx-auto flex max-w-[1440px] flex-col px-5 will-change-transform md:px-10 lg:px-16 ${
          isDesktop
            ? "h-full justify-between gap-3 pt-20 pb-5"
            : "gap-8 pt-16 pb-20"
        }`}
      >
        <div className="js-work-header order-1 flex shrink-0 flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#525252] dark:text-[#A3A3A3]">
              03 // PAMERAN KARYA
            </span>
            <h2 className="font-serif text-xl font-bold md:text-2xl">
              Karya Pilihan
            </h2>
          </div>

          <p className="js-work-count flex items-center gap-3 text-xs font-semibold tracking-wide text-[#525252] md:text-sm dark:text-[#A3A3A3]">
            {isDesktop ? (
              <span className="font-serif text-base font-bold tabular-nums text-[#0A0A0A] md:text-lg dark:text-[#FAFAFA]">
                0{activeIndex + 1} / 0{SELECTED_PROJECTS.length}
              </span>
            ) : null}
            <span>Empat proyek pilihan</span>
          </p>
        </div>

        {isDesktop ? (
          <>
            {/* Film-strip selector pertama di DOM (tampil bawah via order-3) agar Tab maju ke CTA pratinjau */}
            <div className="js-work-strip order-3 shrink-0 border-t border-[#D4D4D4] pt-2.5 dark:border-[#262626]">
              <div
                aria-hidden="true"
                className="motion-reduce:hidden mb-2.5 h-0.5 w-full overflow-hidden bg-[#D4D4D4]/70 dark:bg-[#262626]"
              >
                <div
                  ref={reelFillRef}
                  className="h-full w-full origin-left scale-x-0 bg-[#0A0A0A] dark:bg-[#FAFAFA]"
                />
              </div>

              <ul
                aria-label="Daftar proyek"
                onMouseLeave={() => setHoveredId(null)}
                className="grid grid-cols-4 gap-3"
              >
                {SELECTED_PROJECTS.map((project, index) => {
                  const isActive = project.id === activeProject.id;
                  const isHovered = hoveredId === project.id;

                  return (
                    <li key={project.id} className="js-work-card relative">
                      {isActive ? (
                        <span
                          data-flip-id="work-active-bg"
                          aria-hidden="true"
                          className="absolute inset-0 z-0 rounded-[2px] border border-[#0A0A0A] bg-[#FFFFFF] dark:border-[#FAFAFA] dark:bg-[#141414]"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className={`absolute inset-0 z-0 rounded-[2px] border transition-colors duration-150 ${
                            isHovered
                              ? "border-[#737373] bg-[#FFFFFF]/55 dark:bg-[#141414]/55"
                              : "border-[#D4D4D4] bg-transparent dark:border-[#262626]"
                          }`}
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => handleDesktopCardClick(project.id, index)}
                        onMouseEnter={() => setHoveredId(project.id)}
                        aria-pressed={isActive}
                        className="relative z-10 flex min-h-12 w-full flex-col justify-center gap-0.5 px-3 py-2 text-left transition-transform duration-150 active:scale-[0.99]"
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-[11px] font-bold tracking-[0.14em] tabular-nums text-[#525252] dark:text-[#A3A3A3]">
                            0{index + 1}
                          </span>
                          <RoleBadge role={project.role} />
                        </div>
                        <span className="truncate font-serif text-sm font-bold text-[#0A0A0A] dark:text-[#FAFAFA]">
                          {project.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Panggung widescreen asimetris (order-2) */}
            <div className="js-work-main-grid order-2 grid min-h-0 flex-1 grid-cols-12 items-center gap-8 py-1 xl:gap-12">
              <div className="col-span-5 flex flex-col justify-center">
                <div
                  ref={detailPanelRef}
                  key={activeProject.id}
                  className="flex flex-col gap-3"
                >
                  <div className="js-detail-item flex items-baseline gap-4">
                    <span
                      aria-hidden="true"
                      className="font-serif text-5xl leading-none font-bold tabular-nums opacity-20 xl:text-6xl"
                    >
                      0{activeIndex + 1}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#525252] dark:text-[#A3A3A3]">
                      <span>
                        {activeProject.year} / {activeProject.stack}
                      </span>
                      <RoleBadge role={activeProject.role} />
                    </div>
                  </div>

                  <h3 className="js-detail-item font-serif text-2xl leading-[1.12] font-bold text-[#0A0A0A] xl:text-[2.15rem] dark:text-[#FAFAFA]">
                    {activeProject.title}
                  </h3>

                  <p className="js-detail-item text-sm leading-[1.6] text-[#525252] xl:text-[15px] dark:text-[#A3A3A3]">
                    {activeProject.summary}
                  </p>

                  <div className="js-detail-item flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href={activeProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-[2px] bg-[#0A0A0A] px-5 py-2.5 text-sm font-bold text-[#FAFAFA] transition-colors duration-150 hover:bg-[#262626] dark:bg-[#FAFAFA] dark:text-[#0A0A0A] dark:hover:bg-[#D4D4D4]"
                    >
                      {activeProject.liveLabel}
                    </a>

                    {activeProject.repoUrl ? (
                      <a
                        href={activeProject.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center border-b border-[#0A0A0A] px-1 text-sm font-semibold text-[#0A0A0A] transition-opacity hover:opacity-70 dark:border-[#FAFAFA] dark:text-[#FAFAFA]"
                      >
                        Lihat Kode di GitHub
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="col-span-7 flex h-full items-center justify-end">
                <div data-testid="desktop-project-preview" className="w-full">
                  <div ref={stage3dRef} className="w-full [perspective:1200px]">
                    <div
                      ref={card3dRef}
                      data-testid="desktop-project-stage-3d"
                      className="relative w-full [transform-style:preserve-3d]"
                    >
                      <div
                        ref={wireframe3dRef}
                        aria-hidden="true"
                        style={{ transform: "translateZ(-28px)" }}
                        className="pointer-events-none absolute inset-0 translate-x-3 translate-y-3 rounded-[2px] border border-[#0A0A0A]/25 dark:border-[#FAFAFA]/25"
                      />

                      <div
                        style={{ transform: "translateZ(24px)" }}
                        className="relative aspect-[16/10] max-h-[48svh] w-full overflow-hidden rounded-[2px] border border-[#D4D4D4] bg-[#141414] dark:border-[#262626]"
                      >
                        <div
                          key={`in-${activeProject.id}`}
                          className="js-work-incoming-img relative z-10 h-full w-full overflow-hidden"
                        >
                          <img
                            src={activeProject.imageSrc}
                            alt={activeProject.imageAlt}
                            width={1260}
                            height={800}
                            loading="lazy"
                            decoding="async"
                            className="block h-full w-full object-cover object-center transition-transform duration-500 ease-out hover:scale-[1.02]"
                          />
                        </div>

                        {outgoingSlide ? (
                          <div
                            key={`out-${outgoingSlide.project.id}-${outgoingSlide.key}`}
                            aria-hidden="true"
                            className="js-work-outgoing-img pointer-events-none absolute inset-0 z-20 overflow-hidden bg-[#141414]"
                          >
                            <img
                              src={outgoingSlide.project.imageSrc}
                              alt=""
                              width={1260}
                              height={800}
                              className="block h-full w-full object-cover object-center"
                            />
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div
            aria-label="Daftar proyek"
            className="js-work-mobile-list order-2 flex flex-col gap-10"
          >
            {SELECTED_PROJECTS.map((project, index) => (
              <article key={project.id} className="js-work-mobile-card">
                <div className="js-work-mobile-inner flex flex-col gap-4 rounded-[3px] border border-[#D4D4D4] bg-[#FFFFFF] p-4 shadow-[0_18px_40px_-24px_rgba(10,10,10,0.18)] will-change-transform sm:p-6 dark:border-[#262626] dark:bg-[#141414]">
                  <div className="flex items-center justify-between gap-3 border-b border-[#D4D4D4] pb-3 dark:border-[#262626]">
                    <span className="font-serif text-lg font-bold tabular-nums text-[#0A0A0A] dark:text-[#FAFAFA]">
                      0{index + 1} / 0{SELECTED_PROJECTS.length}
                    </span>

                    <div className="flex items-center gap-2">
                      <RoleBadge role={project.role} />
                      <span className="text-xs font-semibold tracking-wider text-[#525252] dark:text-[#A3A3A3]">
                        {project.year}
                      </span>
                    </div>
                  </div>

                  <div className="aspect-[16/10] w-full overflow-hidden rounded-[2px] border border-[#D4D4D4] bg-[#141414] dark:border-[#262626]">
                    <img
                      src={project.imageSrc}
                      alt={project.imageAlt}
                      width={1260}
                      height={800}
                      loading="lazy"
                      decoding="async"
                      className="js-work-mobile-img block h-full w-full scale-[1.12] object-cover object-center will-change-transform"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <h3 className="font-serif text-xl leading-[1.2] font-bold text-[#0A0A0A] sm:text-2xl dark:text-[#FAFAFA]">
                      {project.title}
                    </h3>

                    <p className="text-xs font-semibold text-[#525252] dark:text-[#A3A3A3]">
                      {project.stack}
                    </p>

                    <p className="text-sm leading-[1.65] text-[#525252] dark:text-[#A3A3A3]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center rounded-[2px] bg-[#0A0A0A] px-5 py-2 text-sm font-bold text-[#FAFAFA] transition-colors duration-150 hover:bg-[#262626] dark:bg-[#FAFAFA] dark:text-[#0A0A0A] dark:hover:bg-[#D4D4D4]"
                    >
                      {project.liveLabel}
                    </a>

                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center border-b border-[#0A0A0A] px-1 text-sm font-semibold text-[#0A0A0A] transition-opacity hover:opacity-70 dark:border-[#FAFAFA] dark:text-[#FAFAFA]"
                      >
                        Lihat Kode di GitHub
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
