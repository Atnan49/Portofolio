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
  hudPolarity: ResolvedTheme;
  sceneLoading: boolean;
  onEnterGallery: () => void;
  onJumpContact: () => void;
  onReturnCore: () => void;
  onSelectProject: (index: number) => void;
  onFocusProject: (index: number | null) => void;
  onStepProject: (delta: -1 | 1) => void;
  onSelectStack: (index: number) => void;
}

export function ChamberOverlays({
  activeChamber,
  nearestProjectIndex,
  focusedProjectIndex,
  activeStackIndex,
  hudPolarity,
  sceneLoading,
  onEnterGallery,
  onJumpContact,
  onReturnCore,
  onSelectProject,
  onFocusProject,
  onStepProject,
  onSelectStack,
}: ChamberOverlaysProps) {
  const isLight = hudPolarity === "light";

  const plateCls = isLight
    ? "bg-[#F4F4F0]/98 text-[#080808] border-[#6B6B66]"
    : "bg-[#0D0D0D]/98 text-[#F5F5F2] border-[#2A2A2A]";
  const drawerCls = isLight
    ? "bg-[#FFFFFF]/98 text-[#080808] border-[#6B6B66]"
    : "bg-[#141414]/98 text-[#F5F5F2] border-[#767676]";
  const mutedCls = isLight ? "text-[#575752]" : "text-[#A6A6A2]";
  const bodyCls = isLight ? "text-[#3A3A36]" : "text-[#C8C8C4]";
  const solidBtnCls = isLight
    ? "bg-[#080808] text-[#F4F4F0] hover:bg-[#222220] active:bg-[#3A3A36]"
    : "bg-[#F5F5F2] text-[#080808] hover:bg-[#DCDCD6] active:bg-[#C8C8C4]";
  const outlineBtnCls = isLight
    ? "bg-[#FFFFFF] text-[#080808] border border-[#6B6B66] hover:bg-[#EAEAE4] active:bg-[#DCDCD4]"
    : "bg-[#141414] text-[#F5F5F2] border border-[#767676] hover:bg-[#1F1F1F] active:bg-[#2A2A2A]";

  const activeProject =
    SELECTED_PROJECTS[focusedProjectIndex ?? nearestProjectIndex] ?? SELECTED_PROJECTS[0];

  return (
    <main
      id="main-content"
      className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between pt-14 pb-[74px]"
    >
      {sceneLoading && (
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-auto mx-auto mt-3 rounded-[2px] border px-4 py-2 text-sm font-semibold ${drawerCls}`}
        >
          Memuat panggung galeri 3D monokrom...
        </div>
      )}

      {activeChamber === "atrium" && (
        <section
          aria-label="Inti Atrium"
          className="flex h-full flex-col justify-between px-4 py-5 sm:px-8 sm:py-7"
        >
          <div className="max-w-3xl">
            <h1
              className={`font-display text-[clamp(2.25rem,5.4vw,4.6rem)] leading-[1.05] font-extrabold tracking-[-0.03em] ${
                isLight ? "text-[#080808]" : "text-[#F5F5F2]"
              }`}
            >
              Atnan Septian
              <br />
              Wijanarko
            </h1>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className={`pointer-events-auto max-w-xl rounded-[2px] border p-5 sm:p-6 ${plateCls}`}>
              <p className="font-display text-base font-bold tracking-[-0.01em] sm:text-lg">
                {PORTFOLIO_PROFILE.role}
              </p>
              <p className={`mt-2.5 text-[15px] leading-[1.6] sm:text-base ${bodyCls}`}>
                {PORTFOLIO_PROFILE.heroIntro}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onEnterGallery}
                  className={`min-h-[44px] rounded-[2px] px-5 py-2.5 text-sm font-bold transition-colors ${solidBtnCls}`}
                >
                  Masuk Galeri Karya
                </button>
                <button
                  type="button"
                  onClick={onJumpContact}
                  className={`min-h-[44px] rounded-[2px] px-5 py-2.5 text-sm font-semibold transition-colors ${outlineBtnCls}`}
                >
                  Langsung ke Kontak
                </button>
              </div>
            </div>

            <p
              className={`hidden rounded-[2px] border px-4 py-2.5 text-[13px] leading-relaxed font-medium lg:block ${plateCls}`}
            >
              Seret objek 3D di tengah untuk memutar. Scroll atau geser untuk keluar dari inti.
            </p>
          </div>
        </section>
      )}

      {activeChamber === "karya" && (
        <section
          aria-label="Galeri Karya Pilihan"
          className="relative flex h-full flex-col justify-between px-4 py-4 sm:px-8 sm:py-6"
        >
          {SELECTED_PROJECTS.length === 0 ? (
            <div className={`pointer-events-auto max-w-md rounded-[2px] border p-5 ${drawerCls}`}>
              <p className="text-base font-bold">Belum ada karya yang ditampilkan.</p>
            </div>
          ) : focusedProjectIndex === null ? (
            <>
              <div className={`pointer-events-auto max-w-lg rounded-[2px] border px-5 py-4 ${plateCls}`}>
                <h2 className="font-display text-xl font-bold tracking-[-0.02em] sm:text-2xl">
                  Galeri Karya Pilihan
                </h2>
                <p className={`mt-1.5 text-sm leading-relaxed sm:text-[15px] ${bodyCls}`}>
                  Geser kiri ke kanan atau klik salah satu monolith 3D untuk membuka detail proyek.
                </p>
              </div>

              <div
                className={`pointer-events-auto flex flex-col gap-3.5 rounded-[2px] border p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between ${drawerCls}`}
              >
                <div className="min-w-0">
                  <p className={`text-[13px] font-semibold tabular-nums ${mutedCls}`}>
                    0{nearestProjectIndex + 1} / 0{SELECTED_PROJECTS.length} · {activeProject.year}
                    {activeProject.role ? ` · ${activeProject.role}` : ""}
                  </p>
                  <p className="font-display mt-1 text-lg leading-snug font-bold tracking-[-0.015em] sm:text-xl">
                    {activeProject.title}
                  </p>
                  <p className={`mt-1 text-sm leading-snug ${bodyCls}`}>{activeProject.stack}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {SELECTED_PROJECTS.map((item, idx) => {
                    const selected = idx === nearestProjectIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectProject(idx)}
                        aria-label={`Pilih karya 0${idx + 1}: ${item.title}`}
                        className={`min-h-[44px] min-w-[44px] rounded-[2px] px-3 text-sm font-bold tabular-nums transition-colors ${
                          selected ? solidBtnCls : outlineBtnCls
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => onFocusProject(nearestProjectIndex)}
                    className={`min-h-[44px] rounded-[2px] px-4.5 text-sm font-bold transition-colors ${solidBtnCls}`}
                  >
                    Buka Detail 3D
                  </button>
                </div>
              </div>
            </>
          ) : (
            <aside
              aria-label={`Detail proyek ${activeProject.title}`}
              data-scrollable="true"
              className={`pointer-events-auto mt-auto ml-auto flex max-h-[74vh] w-full flex-col justify-between overflow-y-auto rounded-[2px] border p-5 sm:p-6 md:my-auto md:max-h-full md:w-[460px] ${drawerCls}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onFocusProject(null)}
                    className={`min-h-[44px] rounded-[2px] px-4 text-sm font-semibold transition-colors ${outlineBtnCls}`}
                  >
                    Kembali ke Galeri
                  </button>
                  <span className={`text-[13px] font-semibold tabular-nums ${mutedCls}`}>
                    0{focusedProjectIndex + 1} / 0{SELECTED_PROJECTS.length}
                  </span>
                </div>

                <div className="mt-5">
                  <p className={`text-[13px] font-semibold ${mutedCls}`}>
                    Tahun {activeProject.year}
                    {activeProject.role ? ` · ${activeProject.role}` : ""}
                  </p>
                  <h2 className="font-display mt-1.5 text-2xl leading-snug font-bold tracking-[-0.02em] sm:text-[28px]">
                    {activeProject.title}
                  </h2>

                  <div className="mt-4 overflow-hidden rounded-[2px] border border-current/20 md:hidden">
                    <img
                      src={activeProject.imageSrc}
                      alt={activeProject.imageAlt}
                      width={640}
                      height={400}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>

                  <p className={`mt-5 text-xs font-bold tracking-[0.08em] uppercase ${mutedCls}`}>
                    Teknologi
                  </p>
                  <p className="mt-1 text-[15px] leading-relaxed font-semibold">
                    {activeProject.stack}
                  </p>

                  <p className={`mt-4 text-[15px] leading-[1.68] ${bodyCls}`}>
                    {activeProject.summary}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-current/15 pt-5">
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex min-h-[46px] w-full items-center justify-center rounded-[2px] px-4 text-sm font-bold transition-colors ${solidBtnCls}`}
                >
                  {activeProject.liveLabel}
                </a>
                {activeProject.repoUrl && (
                  <a
                    href={activeProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex min-h-[46px] w-full items-center justify-center rounded-[2px] px-4 text-sm font-semibold transition-colors ${outlineBtnCls}`}
                  >
                    Lihat Repositori GitHub
                  </a>
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onStepProject(-1)}
                    className={`min-h-[44px] rounded-[2px] px-3 text-sm font-semibold transition-colors ${outlineBtnCls}`}
                  >
                    Karya Sebelumnya
                  </button>
                  <button
                    type="button"
                    onClick={() => onStepProject(1)}
                    className={`min-h-[44px] rounded-[2px] px-3 text-sm font-semibold transition-colors ${outlineBtnCls}`}
                  >
                    Karya Berikutnya
                  </button>
                </div>
              </div>
            </aside>
          )}
        </section>
      )}

      {activeChamber === "studio" && (
        <section
          aria-label="Studio dan Tech Stack"
          className="flex h-full items-end justify-end px-4 py-4 sm:px-8 sm:py-6 lg:items-center"
        >
          <div
            data-scrollable="true"
            className={`pointer-events-auto max-h-full w-full overflow-y-auto rounded-[2px] border p-5 sm:p-7 lg:w-[560px] ${drawerCls}`}
          >
            <div className="flex items-start gap-4 lg:block">
              <img
                src={PORTFOLIO_PROFILE.portraitSrc}
                alt={PORTFOLIO_PROFILE.portraitAlt}
                width={PORTFOLIO_PROFILE.portraitWidth}
                height={PORTFOLIO_PROFILE.portraitHeight}
                className="h-20 w-16 shrink-0 rounded-[2px] border border-current/25 object-cover lg:hidden"
              />
              <div>
                <p className={`text-[13px] font-semibold ${mutedCls}`}>03 / Studio &amp; Stack</p>
                <h2 className="font-display mt-1.5 text-xl leading-[1.35] font-bold tracking-[-0.02em] sm:text-2xl">
                  {PORTFOLIO_PROFILE.aboutLead}
                </h2>
              </div>
            </div>

            <p className={`mt-3.5 text-[15px] leading-[1.68] ${bodyCls}`}>
              {PORTFOLIO_PROFILE.aboutBody}
            </p>

            <dl className="mt-5 grid grid-cols-1 gap-3 border-y border-current/15 py-4 text-sm sm:grid-cols-3">
              {PROFILE_META.map((meta) => (
                <div key={meta.label}>
                  <dt className={`text-xs font-bold tracking-[0.06em] uppercase ${mutedCls}`}>
                    {meta.label}
                  </dt>
                  <dd className="mt-1 font-semibold">{meta.value}</dd>
                </div>
              ))}
            </dl>

            <p className={`mt-5 text-[13px] font-semibold ${mutedCls}`}>
              Lapisan Stack 3D (pilih untuk menyorot keluar)
            </p>
            <div className="mt-3 flex flex-col gap-2.5">
              {STACK_CATEGORIES.map((cat, idx) => {
                const isSelected = idx === activeStackIndex;
                return (
                  <button
                    key={cat.title}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectStack(idx)}
                    onMouseEnter={() => onSelectStack(idx)}
                    className={`min-h-[54px] rounded-[2px] px-4 py-3.5 text-left transition-colors ${
                      isSelected ? solidBtnCls : outlineBtnCls
                    }`}
                  >
                    <span className="font-display block text-sm font-bold tabular-nums">
                      0{idx + 1} · {cat.title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed opacity-90">
                      {cat.items}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {activeChamber === "kontak" && (
        <section
          aria-label="Pavilion Kontak"
          className="flex h-full items-center justify-center px-4 py-4 sm:px-8 sm:py-6"
        >
          <div
            data-scrollable="true"
            className={`pointer-events-auto max-h-full w-full max-w-5xl overflow-y-auto rounded-[2px] border p-5 sm:p-8 ${plateCls}`}
          >
            <ContactDesk
              polarity={hudPolarity}
              onReturnCore={onReturnCore}
              idPrefix="pavilion"
            />
          </div>
        </section>
      )}
    </main>
  );
}
