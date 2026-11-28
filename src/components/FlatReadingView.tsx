import { useState } from "react";
import {
  PORTFOLIO_PROFILE,
  PROFILE_META,
  SELECTED_PROJECTS,
  STACK_CATEGORIES,
} from "../data/portfolio";
import type { ResolvedTheme } from "../utils/theme";
import { ContactDesk } from "./ContactDesk";

interface FlatReadingViewProps {
  theme: ResolvedTheme;
  webglError: string | null;
  onReturn3D?: () => void;
}

export function FlatReadingView({ theme, webglError, onReturn3D }: FlatReadingViewProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeProject = SELECTED_PROJECTS[selectedIdx] ?? SELECTED_PROJECTS[0];

  const isDark = theme === "dark";
  const pageCls = isDark
    ? "bg-[#080808] text-[#F5F5F2]"
    : "bg-[#F4F4F0] text-[#080808]";
  const surfaceCls = isDark
    ? "bg-[#141414] border-[#767676]"
    : "bg-[#FFFFFF] border-[#6B6B66]";
  const ruleCls = isDark ? "border-[#2A2A2A]" : "border-[#D4D4CE]";
  const mutedCls = isDark ? "text-[#A6A6A2]" : "text-[#575752]";
  const bodyCls = isDark ? "text-[#C8C8C4]" : "text-[#3A3A36]";
  const solidBtnCls = isDark
    ? "bg-[#F5F5F2] text-[#080808] hover:bg-[#DCDCD6]"
    : "bg-[#080808] text-[#F4F4F0] hover:bg-[#222220]";
  const outlineBtnCls = isDark
    ? "bg-[#141414] text-[#F5F5F2] border border-[#767676] hover:bg-[#1F1F1F]"
    : "bg-[#FFFFFF] text-[#080808] border border-[#6B6B66] hover:bg-[#EAEAE4]";

  return (
    <div id="top" className={`min-h-screen pt-14 ${pageCls}`}>
      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        {webglError && (
          <div
            role="status"
            className={`mb-6 rounded-[2px] border px-4 py-3 text-sm font-semibold ${surfaceCls}`}
          >
            {webglError}
          </div>
        )}

        <section aria-label="Ringkasan Profil" className={`border-b pb-10 ${ruleCls}`}>
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className={`text-[13px] font-semibold ${mutedCls}`}>
                01 / Inti Atrium
              </p>
              <h1 className="font-display mt-2 text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.06] font-extrabold tracking-[-0.03em]">
                {PORTFOLIO_PROFILE.fullName}
              </h1>
              <p className="mt-4 text-base font-bold sm:text-lg">{PORTFOLIO_PROFILE.role}</p>
              <p className={`mt-2.5 max-w-xl text-[15px] leading-[1.68] sm:text-base ${bodyCls}`}>
                {PORTFOLIO_PROFILE.heroIntro}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#flat-karya"
                  className={`inline-flex min-h-[44px] items-center rounded-[2px] px-5 text-sm font-bold ${solidBtnCls}`}
                >
                  Lihat 4 Karya Pilihan
                </a>
                <a
                  href="#flat-kontak"
                  className={`inline-flex min-h-[44px] items-center rounded-[2px] px-5 text-sm font-semibold ${outlineBtnCls}`}
                >
                  Hubungi Atnan
                </a>
                {onReturn3D && !webglError && (
                  <button
                    type="button"
                    onClick={onReturn3D}
                    className={`min-h-[44px] rounded-[2px] px-5 text-sm font-semibold ${outlineBtnCls}`}
                  >
                    Buka Tur Galeri 3D
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className={`overflow-hidden rounded-[2px] border p-2 ${surfaceCls}`}>
                <img
                  src={PORTFOLIO_PROFILE.portraitSrc}
                  alt={PORTFOLIO_PROFILE.portraitAlt}
                  width={PORTFOLIO_PROFILE.portraitWidth}
                  height={PORTFOLIO_PROFILE.portraitHeight}
                  fetchPriority="high"
                  className="aspect-[747/899] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="flat-karya" aria-label="Karya Pilihan" className={`border-b py-12 ${ruleCls}`}>
          <p className={`text-[13px] font-semibold ${mutedCls}`}>
            02 / Galeri Karya Pilihan
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
            Karya yang Dibangun
          </h2>

          {SELECTED_PROJECTS.length === 0 ? (
            <p className={`mt-4 text-sm ${bodyCls}`}>Belum ada proyek yang terdaftar.</p>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="flex flex-col gap-2.5 lg:col-span-5" role="tablist" aria-label="Daftar proyek">
                {SELECTED_PROJECTS.map((project, idx) => {
                  const selected = idx === selectedIdx;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setSelectedIdx(idx)}
                      className={`min-h-[56px] rounded-[2px] px-4 py-3.5 text-left transition-colors ${
                        selected ? solidBtnCls : outlineBtnCls
                      }`}
                    >
                      <span className="block text-xs font-bold tabular-nums opacity-80">
                        0{idx + 1} / {project.year}
                        {project.role ? ` | ${project.role}` : ""}
                      </span>
                      <span className="font-display mt-0.5 block text-base font-extrabold">
                        {project.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <article
                key={activeProject.id}
                role="tabpanel"
                className={`project-swap rounded-[2px] border p-5 sm:p-6 lg:col-span-7 ${surfaceCls}`}
              >
                <div className="overflow-hidden rounded-[2px] border border-current/20">
                  <img
                    src={activeProject.imageSrc}
                    alt={activeProject.imageAlt}
                    width={960}
                    height={600}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <p className={`mt-4 text-[13px] font-semibold ${mutedCls}`}>
                  {activeProject.stack}
                </p>
                <h3 className="font-display mt-1.5 text-2xl leading-snug font-bold tracking-[-0.02em]">
                  {activeProject.title}
                </h3>
                <p className={`mt-2.5 text-[15px] leading-[1.68] ${bodyCls}`}>
                  {activeProject.summary}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex min-h-[44px] items-center rounded-[2px] px-5 text-sm font-bold ${solidBtnCls}`}
                  >
                    {activeProject.liveLabel}
                  </a>
                  {activeProject.repoUrl && (
                    <a
                      href={activeProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex min-h-[44px] items-center rounded-[2px] px-5 text-sm font-semibold ${outlineBtnCls}`}
                    >
                      Lihat Repositori GitHub
                    </a>
                  )}
                </div>
              </article>
            </div>
          )}
        </section>

        <section id="flat-studio" aria-label="Tentang dan Tech Stack" className={`border-b py-12 ${ruleCls}`}>
          <p className={`text-[13px] font-semibold ${mutedCls}`}>
            03 / Studio &amp; Stack
          </p>
          <div className="mt-3 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-2xl leading-[1.3] font-bold tracking-[-0.02em] sm:text-3xl">
                {PORTFOLIO_PROFILE.aboutLead}
              </h2>
              <p className={`mt-3.5 text-[15px] leading-[1.68] sm:text-base ${bodyCls}`}>
                {PORTFOLIO_PROFILE.aboutBody}
              </p>
              <dl className={`mt-6 divide-y border-y ${ruleCls}`}>
                {PROFILE_META.map((item) => (
                  <div key={item.label} className="flex justify-between py-3 text-sm">
                    <dt className={`font-bold ${mutedCls}`}>{item.label}</dt>
                    <dd className="font-semibold">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-6">
              {STACK_CATEGORIES.map((cat, idx) => (
                <div key={cat.title} className={`rounded-[2px] border p-4 ${surfaceCls}`}>
                  <p className={`text-xs font-bold tracking-wider uppercase tabular-nums ${mutedCls}`}>
                    0{idx + 1} / {cat.title}
                  </p>
                  <p className="mt-1.5 text-sm font-semibold">{cat.items}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="flat-kontak" aria-label="Kontak" className="py-12">
          <ContactDesk polarity={theme} idPrefix="flat-contact" />
        </section>
      </main>
    </div>
  );
}
