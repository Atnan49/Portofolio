import { PORTFOLIO_PROFILE } from "../data/portfolio";
import { scrollToPortfolioAnchor } from "../lib/gsap";
import type { SectionId } from "../utils/motionChoreography";
import type { ResolvedTheme } from "../utils/theme";

interface HeaderProps {
  resolvedTheme: ResolvedTheme;
  activeSection?: SectionId;
  overDarkStage?: boolean;
  compact?: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
}

const NAV_ITEMS: { id: SectionId; href: string; label: string }[] = [
  { id: "tentang", href: "#tentang", label: "Tentang" },
  { id: "karya", href: "#karya", label: "Karya" },
  { id: "kontak", href: "#kontak", label: "Kontak" },
];

const SCENE_SLOTS: { id: SectionId; label: string }[] = [
  { id: "hero", label: "01 // PEMBUKA" },
  { id: "tentang", label: "02 // PROFIL" },
  { id: "karya", label: "03 // KARYA" },
  { id: "kontak", label: "04 // KONTAK" },
];

export function Header({
  resolvedTheme,
  activeSection = "hero",
  overDarkStage = resolvedTheme === "dark",
  compact = false,
  onToggleTheme,
  onOpenMobileMenu,
}: HeaderProps) {
  const nextLabel = resolvedTheme === "dark" ? "Mode: Terang" : "Mode: Gelap";
  const themeAriaLabel =
    resolvedTheme === "dark"
      ? "Ganti ke mode terang"
      : "Ganti ke mode gelap";

  const activeSceneIndex = Math.max(
    0,
    SCENE_SLOTS.findIndex((item) => item.id === activeSection)
  );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-3 sm:px-6 md:px-10">
      {/* Scrim tipis agar konten yang digulir tidak terlihat di celah atas header */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-6 bg-gradient-to-b to-transparent transition-colors duration-300 ${
          overDarkStage ? "from-[#0A0A0A]" : "from-[#F7F7F5]"
        }`}
      />
      <div
        className={`pointer-events-auto relative mx-auto flex max-w-[1400px] items-center justify-between rounded-[2px] border px-3.5 backdrop-blur-md transition-[colors,padding] duration-300 sm:px-6 ${
          compact ? "py-2" : "py-2.5"
        } ${
          overDarkStage
            ? "border-[#262626] bg-[#0A0A0A]/86 text-[#FAFAFA]"
            : "border-[#D4D4D4] bg-[#F7F7F5]/88 text-[#0A0A0A]"
        }`}
      >
        <div className="flex items-center">
          <a
            href="#hero"
            onClick={(event) => {
              event.preventDefault();
              scrollToPortfolioAnchor("#hero");
            }}
            className="inline-flex min-h-10 items-center font-serif text-base font-semibold tracking-tight transition-opacity hover:opacity-75 md:text-lg"
          >
            {PORTFOLIO_PROFILE.brandName}
          </a>

          <span
            aria-hidden="true"
            className={`ml-2 text-[11px] font-bold tracking-[0.14em] tabular-nums sm:hidden ${
              overDarkStage ? "text-[#A3A3A3]" : "text-[#525252]"
            }`}
          >
            0{activeSceneIndex + 1}
          </span>

          <div
            aria-hidden="true"
            className={`ml-4 hidden items-center border-l pl-4 sm:flex ${
              overDarkStage ? "border-[#262626]" : "border-[#D4D4D4]"
            }`}
          >
            <div className="h-5 overflow-hidden">
              <div
                style={{ transform: `translateY(-${activeSceneIndex * 20}px)` }}
                className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              >
                {SCENE_SLOTS.map((slot) => (
                  <div
                    key={slot.id}
                    className={`flex h-5 items-center text-[11px] font-bold tracking-[0.14em] uppercase tabular-nums ${
                      overDarkStage ? "text-[#A3A3A3]" : "text-[#525252]"
                    }`}
                  >
                    {slot.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isCurrent ? "location" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToPortfolioAnchor(item.href);
                }}
                className={`group relative inline-flex min-h-10 items-center text-sm font-medium transition-colors ${
                  overDarkStage
                    ? isCurrent
                      ? "text-[#FAFAFA]"
                      : "text-[#A3A3A3] hover:text-[#FAFAFA]"
                    : isCurrent
                      ? "text-[#0A0A0A]"
                      : "text-[#525252] hover:text-[#0A0A0A]"
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-1.5 h-px origin-left bg-current transition-transform duration-200 ${
                    isCurrent ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </a>
            );
          })}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeAriaLabel}
            className={`inline-flex min-h-10 items-center justify-center rounded-[2px] border px-3.5 text-xs font-semibold transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.97] ${
              overDarkStage
                ? "border-[#737373] bg-[#141414] text-[#FAFAFA] hover:bg-[#FAFAFA] hover:text-[#0A0A0A]"
                : "border-[#737373] bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FAFAFA]"
            }`}
          >
            {nextLabel}
          </button>
        </nav>

        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeAriaLabel}
            className={`inline-flex min-h-11 items-center justify-center rounded-[2px] border px-3 text-xs font-semibold transition-transform duration-150 active:scale-[0.96] ${
              overDarkStage
                ? "border-[#737373] bg-[#141414] text-[#FAFAFA]"
                : "border-[#737373] bg-[#FFFFFF] text-[#0A0A0A]"
            }`}
          >
            {resolvedTheme === "dark" ? "Terang" : "Gelap"}
          </button>

          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-haspopup="dialog"
            className={`inline-flex min-h-11 items-center justify-center rounded-[2px] px-3.5 text-xs font-bold tracking-wide transition-transform duration-150 active:scale-[0.96] ${
              overDarkStage
                ? "bg-[#FAFAFA] text-[#0A0A0A]"
                : "bg-[#0A0A0A] text-[#FAFAFA]"
            }`}
          >
            Menu
          </button>
        </div>
      </div>
    </header>
  );
}
