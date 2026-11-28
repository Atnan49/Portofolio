import { useEffect, useState, type CSSProperties } from "react";
import {
  PORTFOLIO_PROFILE,
  PROFILE_META,
  SELECTED_PROJECTS,
  STACK_CATEGORIES,
} from "../data/portfolio";
import type { ChamberId } from "../utils/galleryState";
import type { ResolvedTheme } from "../utils/theme";
import { ContactDesk } from "./ContactDesk";

export interface ChamberOverlaysProps {
  activeChamber: ChamberId;
  nearestProjectIndex: number;
  focusedProjectIndex: number | null;
  activeStackIndex: number;
  siteTheme: ResolvedTheme;
  sceneLoading: boolean;
  onEnterGallery: () => void;
  onJumpContact: () => void;
  onReturnCore: () => void;
  onSelectProject: (index: number) => void;
  onFocusProject: (index: number | null) => void;
  onStepProject: (delta: -1 | 1) => void;
  onSelectStack: (index: number) => void;
}

const CHAMBER_ORDER: Record<ChamberId, number> = {
  atrium: 0,
  karya: 1,
  studio: 2,
  kontak: 3,
};

function getChamberState(chamber: ChamberId, active: ChamberId): "before" | "active" | "after" {
  const diff = CHAMBER_ORDER[chamber] - CHAMBER_ORDER[active];
  if (diff === 0) return "active";
  return diff < 0 ? "before" : "after";
}

function getToneClasses(polarity: ResolvedTheme) {
  const isLight = polarity === "light";
  return {
    isLight,
    plateCls: isLight
      ? "bg-[#F4F4F0]/98 text-[#080808] border-[#6B6B66]"
      : "bg-[#0D0D0D]/98 text-[#F5F5F2] border-[#2A2A2A]",
    drawerCls: isLight
      ? "bg-[#FFFFFF]/98 text-[#080808] border-[#6B6B66]"
      : "bg-[#141414]/98 text-[#F5F5F2] border-[#767676]",
    mutedCls: isLight ? "text-[#575752]" : "text-[#A6A6A2]",
    bodyCls: isLight ? "text-[#3A3A36]" : "text-[#C8C8C4]",
    solidBtnCls: isLight
      ? "bg-[#080808] text-[#F4F4F0] hover:bg-[#222220] active:bg-[#3A3A36]"
      : "bg-[#F5F5F2] text-[#080808] hover:bg-[#DCDCD6] active:bg-[#C8C8C4]",
    outlineBtnCls: isLight
      ? "bg-[#FFFFFF] text-[#080808] border border-[#6B6B66] hover:bg-[#EAEAE4] active:bg-[#DCDCD4]"
      : "bg-[#141414] text-[#F5F5F2] border border-[#767676] hover:bg-[#1F1F1F] active:bg-[#2A2A2A]",
  };
}

function staggerStyle(step: number): CSSProperties {
  return { "--stagger": step } as CSSProperties;
}

function cardDelayStyle(ms: number): CSSProperties {
  return { "--card-delay": `${ms}ms` } as CSSProperties;
}

export function ChamberOverlays({
  activeChamber,
  nearestProjectIndex,
  focusedProjectIndex,
  activeStackIndex,
  siteTheme,
  sceneLoading,
  onEnterGallery,
  onJumpContact,
  onReturnCore,
  onSelectProject,
  onFocusProject,
  onStepProject,
  onSelectStack,
}: ChamberOverlaysProps) {
  // Keep last focused project cached so Dossier Drawer animates out smoothly without blanking
  const [cachedDrawerIndex, setCachedDrawerIndex] = useState<number>(0);

  useEffect(() => {
    if (focusedProjectIndex !== null) {
      setCachedDrawerIndex(focusedProjectIndex);
    }
  }, [focusedProjectIndex]);

  // Separate gallery polarity (01-03) and pavilion polarity (04) so outgoing cards never flash color
  const galleryTone = getToneClasses(siteTheme);
  const pavilionPolarity: ResolvedTheme = siteTheme === "dark" ? "light" : "dark";
  const pavilionTone = getToneClasses(pavilionPolarity);

  const atriumState = getChamberState("atrium", activeChamber);
  const karyaState = getChamberState("karya", activeChamber);
  const studioState = getChamberState("studio", activeChamber);
  const kontakState = getChamberState("kontak", activeChamber);

  const isDrawerOpen = activeChamber === "karya" && focusedProjectIndex !== null;
  const activeProject = SELECTED_PROJECTS[nearestProjectIndex] ?? SELECTED_PROJECTS[0];
  const drawerProjectIndex = focusedProjectIndex ?? cachedDrawerIndex;
  const drawerProject = SELECTED_PROJECTS[drawerProjectIndex] ?? SELECTED_PROJECTS[0];

  return (
    <main
      id="main-content"
      className="pointer-events-none fixed inset-0 z-10 pt-14 pb-[74px]"
    >
      <div className="relative h-full w-full">
        {sceneLoading && (
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-auto absolute top-3 left-1/2 z-30 -translate-x-1/2 rounded-[2px] border px-4 py-2 text-sm font-semibold ${galleryTone.drawerCls}`}
          >
            Memuat panggung galeri 3D monokrom...
          </div>
        )}

        {/* ================================================================ */}
        {/* 01 / INTI ATRIUM                                                 */}
        {/* ================================================================ */}
        <section
          aria-label="Inti Atrium"
          aria-hidden={atriumState !== "active"}
          inert={atriumState !== "active"}
          data-chamber-state={atriumState}
          className="chamber-stage flex h-full flex-col justify-between px-4 py-5 sm:px-8 sm:py-7"
        >
          <div className="spatial-card max-w-3xl" data-motion="emerge">
            <h1
              className={`font-display text-[clamp(2.25rem,5.4vw,4.6rem)] leading-[1.05] font-extrabold tracking-[-0.03em] ${
                galleryTone.isLight ? "text-[#080808]" : "text-[#F5F5F2]"
              }`}
            >
              Atnan Septian
              <br />
              Wijanarko
            </h1>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div
              data-motion="emerge"
              style={cardDelayStyle(60)}
              className={`spatial-card pointer-events-auto max-w-xl rounded-[2px] border p-5 sm:p-6 ${galleryTone.plateCls}`}
            >
              <p
                style={staggerStyle(0)}
                className="stagger-item font-display text-base font-bold tracking-[-0.01em] sm:text-lg"
              >
                {PORTFOLIO_PROFILE.role}
              </p>
              <p
                style={staggerStyle(1)}
                className={`stagger-item mt-2.5 text-[15px] leading-[1.6] sm:text-base ${galleryTone.bodyCls}`}
              >
                {PORTFOLIO_PROFILE.heroIntro}
              </p>
              <div style={staggerStyle(2)} className="stagger-item mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onEnterGallery}
                  className={`min-h-[44px] rounded-[2px] px-5 py-2.5 text-sm font-bold transition-colors ${galleryTone.solidBtnCls}`}
                >
                  Masuk Galeri Karya
                </button>
                <button
                  type="button"
                  onClick={onJumpContact}
                  className={`min-h-[44px] rounded-[2px] px-5 py-2.5 text-sm font-semibold transition-colors ${galleryTone.outlineBtnCls}`}
                >
                  Langsung ke Kontak
                </button>
              </div>
            </div>

            <p
              data-motion="rail"
              style={cardDelayStyle(140)}
              className={`spatial-card hidden rounded-[2px] border px-4 py-2.5 text-[13px] leading-relaxed font-medium lg:block ${galleryTone.plateCls}`}
            >
              Seret objek 3D di tengah untuk memutar. Scroll atau geser untuk keluar dari inti.
            </p>
          </div>
        </section>

        {/* ================================================================ */}
        {/* 02 / GALERI KARYA PILIHAN + DOSSIER DRAWER                       */}
        {/* ================================================================ */}
        <section
          aria-label="Galeri Karya Pilihan"
          aria-hidden={karyaState !== "active"}
          inert={karyaState !== "active"}
          data-chamber-state={karyaState}
          className="chamber-stage relative flex h-full flex-col justify-between px-4 py-4 sm:px-8 sm:py-6"
        >
          {SELECTED_PROJECTS.length === 0 ? (
            <div
              data-motion="rail"
              className={`spatial-card pointer-events-auto max-w-md rounded-[2px] border p-5 ${galleryTone.drawerCls}`}
            >
              <p className="text-base font-bold">Belum ada karya yang ditampilkan.</p>
            </div>
          ) : (
            <>
              <div
                data-motion="rail"
                data-sub-active={isDrawerOpen ? "false" : "true"}
                aria-hidden={isDrawerOpen}
                inert={isDrawerOpen}
                className={`spatial-card pointer-events-auto max-w-lg rounded-[2px] border px-5 py-4 ${galleryTone.plateCls}`}
              >
                <h2
                  style={staggerStyle(0)}
                  className="stagger-item font-display text-xl font-bold tracking-[-0.02em] sm:text-2xl"
                >
                  Galeri Karya Pilihan
                </h2>
                <p
                  style={staggerStyle(1)}
                  className={`stagger-item mt-1.5 text-sm leading-relaxed sm:text-[15px] ${galleryTone.bodyCls}`}
                >
                  Geser kiri ke kanan atau klik salah satu monolith 3D untuk membuka detail proyek.
                </p>
              </div>

              <div
                data-motion="slide-up"
                data-sub-active={isDrawerOpen ? "false" : "true"}
                aria-hidden={isDrawerOpen}
                inert={isDrawerOpen}
                style={cardDelayStyle(70)}
                className={`spatial-card pointer-events-auto flex flex-col gap-3.5 rounded-[2px] border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between ${galleryTone.drawerCls}`}
              >
                <div key={activeProject.id} className="project-swap min-w-0">
                  <p className={`text-[13px] font-semibold tabular-nums ${galleryTone.mutedCls}`}>
                    0{nearestProjectIndex + 1} / 0{SELECTED_PROJECTS.length} · {activeProject.year}
                    {activeProject.role ? ` · ${activeProject.role}` : ""}
                  </p>
                  <p className="font-display mt-1 text-lg leading-snug font-bold tracking-[-0.015em] sm:text-xl">
                    {activeProject.title}
                  </p>
                  <p className={`mt-1 text-sm leading-snug ${galleryTone.bodyCls}`}>
                    {activeProject.stack}
                  </p>
                </div>

                <div
                  style={staggerStyle(1)}
                  className="stagger-item flex flex-wrap items-center gap-2"
                >
                  {SELECTED_PROJECTS.map((item, idx) => {
                    const selected = idx === nearestProjectIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectProject(idx)}
                        aria-label={`Pilih karya 0${idx + 1}: ${item.title}`}
                        className={`min-h-[44px] min-w-[44px] rounded-[2px] px-3 text-sm font-bold tabular-nums transition-colors ${
                          selected ? galleryTone.solidBtnCls : galleryTone.outlineBtnCls
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onFocusProject(nearestProjectIndex)}
                    className={`min-h-[44px] rounded-[2px] px-4.5 text-sm font-bold transition-colors ${galleryTone.solidBtnCls}`}
                  >
                    Buka Detail 3D
                  </button>
                </div>
              </div>

              <aside
                aria-label={`Detail proyek ${drawerProject.title}`}
                aria-hidden={!isDrawerOpen}
                inert={!isDrawerOpen}
                data-open={isDrawerOpen ? "true" : "false"}
                data-scrollable="true"
                className={`dossier-drawer absolute inset-x-4 bottom-4 z-20 flex max-h-[76vh] flex-col justify-between overflow-y-auto rounded-[2px] border p-5 sm:inset-x-8 sm:bottom-6 sm:p-6 md:inset-y-6 md:right-8 md:left-auto md:max-h-full md:w-[460px] ${galleryTone.drawerCls}`}
              >
                <div>
                  <div
                    style={staggerStyle(0)}
                    className="stagger-item flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onFocusProject(null)}
                      className={`min-h-[44px] rounded-[2px] px-4 text-sm font-semibold transition-colors ${galleryTone.outlineBtnCls}`}
                    >
                      Kembali ke Galeri
                    </button>
                    <span
                      className={`text-[13px] font-semibold tabular-nums ${galleryTone.mutedCls}`}
                    >
                      0{drawerProjectIndex + 1} / 0{SELECTED_PROJECTS.length}
                    </span>
                  </div>

                  <div key={drawerProject.id} className="project-swap mt-5">
                    <p
                      style={staggerStyle(1)}
                      className={`stagger-item text-[13px] font-semibold ${galleryTone.mutedCls}`}
                    >
                      Tahun {drawerProject.year}
                      {drawerProject.role ? ` · ${drawerProject.role}` : ""}
                    </p>
                    <h2
                      style={staggerStyle(1)}
                      className="stagger-item font-display mt-1.5 text-2xl leading-snug font-bold tracking-[-0.02em] sm:text-[28px]"
                    >
                      {drawerProject.title}
                    </h2>

                    <div
                      style={staggerStyle(2)}
                      className="stagger-item mt-4 overflow-hidden rounded-[2px] border border-current/20 md:hidden"
                    >
                      <img
                        src={drawerProject.imageSrc}
                        alt={drawerProject.imageAlt}
                        width={640}
                        height={400}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>

                    <p
                      style={staggerStyle(2)}
                      className={`stagger-item mt-5 text-xs font-bold tracking-[0.08em] uppercase ${galleryTone.mutedCls}`}
                    >
                      Teknologi
                    </p>
                    <p
                      style={staggerStyle(2)}
                      className="stagger-item mt-1 text-[15px] leading-relaxed font-semibold"
                    >
                      {drawerProject.stack}
                    </p>

                    <p
                      style={staggerStyle(3)}
                      className={`stagger-item mt-4 text-[15px] leading-[1.68] ${galleryTone.bodyCls}`}
                    >
                      {drawerProject.summary}
                    </p>
                  </div>
                </div>

                <div
                  style={staggerStyle(4)}
                  className="stagger-item mt-6 space-y-3 border-t border-current/15 pt-5"
                >
                  <a
                    href={drawerProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex min-h-[46px] w-full items-center justify-center rounded-[2px] px-4 text-sm font-bold transition-colors ${galleryTone.solidBtnCls}`}
                  >
                    {drawerProject.liveLabel}
                  </a>

                  {drawerProject.repoUrl && (
                    <a
                      href={drawerProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`flex min-h-[46px] w-full items-center justify-center rounded-[2px] px-4 text-sm font-semibold transition-colors ${galleryTone.outlineBtnCls}`}
                    >
                      Lihat Repositori GitHub
                    </a>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onStepProject(-1)}
                      className={`min-h-[44px] rounded-[2px] px-3 text-sm font-semibold transition-colors ${galleryTone.outlineBtnCls}`}
                    >
                      Karya Sebelumnya
                    </button>
                    <button
                      type="button"
                      onClick={() => onStepProject(1)}
                      className={`min-h-[44px] rounded-[2px] px-3 text-sm font-semibold transition-colors ${galleryTone.outlineBtnCls}`}
                    >
                      Karya Berikutnya
                    </button>
                  </div>
                </div>
              </aside>
            </>
          )}
        </section>

        {/* ================================================================ */}
        {/* 03 / STUDIO & TECH STACK                                         */}
        {/* ================================================================ */}
        <section
          aria-label="Studio dan Tech Stack"
          aria-hidden={studioState !== "active"}
          inert={studioState !== "active"}
          data-chamber-state={studioState}
          className="chamber-stage flex h-full items-end justify-end px-4 py-4 sm:px-8 sm:py-5 lg:items-center"
        >
          <div
            data-motion="slide-right"
            data-scrollable="true"
            className={`spatial-card pointer-events-auto max-h-full w-full overflow-y-auto rounded-[2px] border p-5 sm:p-6 lg:w-[550px] ${galleryTone.drawerCls}`}
          >
            <div style={staggerStyle(0)} className="stagger-item flex items-start gap-4 lg:block">
              <img
                src={PORTFOLIO_PROFILE.portraitSrc}
                alt={PORTFOLIO_PROFILE.portraitAlt}
                width={PORTFOLIO_PROFILE.portraitWidth}
                height={PORTFOLIO_PROFILE.portraitHeight}
                className="h-20 w-16 shrink-0 rounded-[2px] border border-current/25 object-cover lg:hidden"
              />
              <div>
                <p className={`text-[13px] font-semibold ${galleryTone.mutedCls}`}>
                  03 / Studio &amp; Stack
                </p>
                <h2 className="font-display mt-1 text-xl leading-[1.3] font-bold tracking-[-0.02em] sm:text-2xl">
                  {PORTFOLIO_PROFILE.aboutLead}
                </h2>
              </div>
            </div>

            <p
              style={staggerStyle(1)}
              className={`stagger-item mt-3 text-[15px] leading-[1.6] ${galleryTone.bodyCls}`}
            >
              {PORTFOLIO_PROFILE.aboutBody}
            </p>

            <dl
              style={staggerStyle(2)}
              className="stagger-item mt-4 grid grid-cols-1 gap-2.5 border-y border-current/15 py-3 text-sm sm:grid-cols-3"
            >
              {PROFILE_META.map((meta) => (
                <div key={meta.label}>
                  <dt className={`text-xs font-bold tracking-[0.06em] uppercase ${galleryTone.mutedCls}`}>
                    {meta.label}
                  </dt>
                  <dd className="mt-0.5 font-semibold">{meta.value}</dd>
                </div>
              ))}
            </dl>

            <p
              style={staggerStyle(3)}
              className={`stagger-item mt-4 text-[13px] font-semibold ${galleryTone.mutedCls}`}
            >
              Lapisan Stack 3D (pilih untuk menyorot keluar)
            </p>
            <div className="mt-2.5 flex flex-col gap-2">
              {STACK_CATEGORIES.map((cat, idx) => {
                const isSelected = idx === activeStackIndex;
                return (
                  <div key={cat.title} style={staggerStyle(3 + idx)} className="stagger-item">
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => onSelectStack(idx)}
                      onMouseEnter={() => onSelectStack(idx)}
                      className={`min-h-[48px] w-full rounded-[2px] px-4 py-2.5 text-left transition-colors ${
                        isSelected ? galleryTone.solidBtnCls : galleryTone.outlineBtnCls
                      }`}
                    >
                      <span className="font-display block text-sm font-bold tabular-nums">
                        0{idx + 1} · {cat.title}
                      </span>
                      <span className="mt-0.5 block text-sm leading-snug opacity-90">
                        {cat.items}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================ */}
        {/* 04 / PAVILION KONTAK                                             */}
        {/* ================================================================ */}
        <section
          aria-label="Pavilion Kontak"
          aria-hidden={kontakState !== "active"}
          inert={kontakState !== "active"}
          data-chamber-state={kontakState}
          className="chamber-stage flex h-full items-center justify-center px-4 py-4 sm:px-8 sm:py-6"
        >
          <div
            data-motion="emerge"
            data-scrollable="true"
            className={`spatial-card pointer-events-auto max-h-full w-full max-w-5xl overflow-y-auto rounded-[2px] border p-5 sm:p-8 ${pavilionTone.plateCls}`}
          >
            <ContactDesk
              polarity={pavilionPolarity}
              onReturnCore={onReturnCore}
              idPrefix="pavilion"
            />
          </div>
        </section>
      </div>
    </main>
  );
}
