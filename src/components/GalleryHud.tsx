import { useEffect, useRef } from "react";
import { CHAMBERS, type ChamberId } from "../utils/galleryState";
import type { ResolvedTheme } from "../utils/theme";

export interface GalleryHudProps {
  activeChamber: ChamberId;
  progress: number;
  siteTheme: ResolvedTheme;
  hudPolarity: ResolvedTheme;
  flatMode: boolean;
  webglUnavailable: boolean;
  paused: boolean;
  mobileMenuOpen: boolean;
  onSelectChamber: (id: ChamberId) => void;
  onStepChamber: (delta: -1 | 1) => void;
  onToggleTheme: () => void;
  onToggleFlatMode: () => void;
  onTogglePaused: () => void;
  onResetOrbit: () => void;
  onOpenMobileMenu: () => void;
  onCloseMobileMenu: () => void;
}

export function GalleryHud({
  activeChamber,
  progress,
  siteTheme,
  hudPolarity,
  flatMode,
  webglUnavailable,
  paused,
  mobileMenuOpen,
  onSelectChamber,
  onStepChamber,
  onToggleTheme,
  onToggleFlatMode,
  onTogglePaused,
  onResetOrbit,
  onOpenMobileMenu,
  onCloseMobileMenu,
}: GalleryHudProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const activeIdx = Math.max(
    0,
    CHAMBERS.findIndex((c) => c.id === activeChamber)
  );
  const activeMeta = CHAMBERS[activeIdx] ?? CHAMBERS[0];
  const isLightHud = hudPolarity === "light";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mobileMenuOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileMenuOpen && dialog.open) {
      dialog.close();
      triggerRef.current?.focus();
    }
  }, [mobileMenuOpen]);

  const barCls = isLightHud
    ? "bg-[#F4F4F0]/95 text-[#080808] border-[#D4D4CE]"
    : "bg-[#080808]/95 text-[#F5F5F2] border-[#2A2A2A]";
  const mutedCls = isLightHud ? "text-[#575752]" : "text-[#A6A6A2]";
  const btnOutlineCls = isLightHud
    ? "bg-[#FFFFFF] text-[#080808] border border-[#6B6B66] hover:bg-[#EAEAE4] active:bg-[#DCDCD4]"
    : "bg-[#141414] text-[#F5F5F2] border border-[#767676] hover:bg-[#1F1F1F] active:bg-[#2A2A2A]";
  const btnSolidCls = isLightHud
    ? "bg-[#080808] text-[#F4F4F0] hover:bg-[#222220] active:bg-[#3A3A36]"
    : "bg-[#F5F5F2] text-[#080808] hover:bg-[#DCDCD6] active:bg-[#C8C8C4]";

  const drawerCls =
    siteTheme === "dark"
      ? "bg-[#141414] text-[#F5F5F2] border-l border-[#767676]"
      : "bg-[#FFFFFF] text-[#080808] border-l border-[#6B6B66]";

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-30 flex h-14 items-center justify-between border-b px-4 transition-colors duration-300 sm:px-8 ${barCls}`}
      >
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={() => onSelectChamber("atrium")}
            className="font-display shrink-0 text-sm font-extrabold tracking-tight"
          >
            ATNAN SEPTIAN
          </button>
          <span className={`hidden truncate text-xs font-semibold tabular-nums sm:inline ${mutedCls}`}>
            {flatMode
              ? "MODE BACA 2D  |  MONOKROM"
              : `${activeMeta.code} / 04  ${activeMeta.label.toUpperCase()}  |  ${activeMeta.axisHint}`}
          </span>
        </div>

        <nav aria-label="Kontrol panggung dan tema" className="hidden items-center gap-2 md:flex">
          {!flatMode && activeChamber === "atrium" && (
            <button
              type="button"
              onClick={onResetOrbit}
              className={`min-h-[36px] rounded-[2px] px-3 text-xs font-semibold transition-colors ${btnOutlineCls}`}
            >
              Reset Sudut
            </button>
          )}
          {!flatMode && (
            <button
              type="button"
              aria-pressed={paused}
              onClick={onTogglePaused}
              className={`min-h-[36px] rounded-[2px] px-3 text-xs font-semibold transition-colors ${btnOutlineCls}`}
            >
              {paused ? "Lanjut 3D" : "Jeda 3D"}
            </button>
          )}
          <button
            type="button"
            aria-pressed={flatMode}
            disabled={webglUnavailable && flatMode}
            onClick={onToggleFlatMode}
            className={`min-h-[36px] rounded-[2px] px-3 text-xs font-semibold transition-colors ${btnOutlineCls}`}
          >
            {flatMode ? (webglUnavailable ? "Mode Baca 2D" : "Buka Mode 3D") : "Mode Baca"}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className={`min-h-[36px] rounded-[2px] px-3.5 text-xs font-bold transition-colors ${btnSolidCls}`}
          >
            {siteTheme === "dark" ? "Tema: Gelap" : "Tema: Terang"}
          </button>
        </nav>

        <div className="flex items-center gap-2.5 md:hidden">
          <span className={`text-xs font-bold tabular-nums ${mutedCls}`}>
            {flatMode ? "2D" : `${activeMeta.code} / 04`}
          </span>
          <button
            ref={triggerRef}
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-gallery-drawer"
            onClick={onOpenMobileMenu}
            className={`min-h-[44px] min-w-[68px] rounded-[2px] px-3.5 text-xs font-bold ${btnOutlineCls}`}
          >
            Menu
          </button>
        </div>
      </header>

      {!flatMode && (
        <nav
          aria-label="Navigasi ruang galeri 3D"
          className={`fixed right-0 bottom-0 left-0 z-30 border-t transition-colors duration-300 ${barCls}`}
        >
          <div
            className={`h-[2px] w-full ${isLightHud ? "bg-[#D4D4CE]" : "bg-[#2A2A2A]"}`}
            aria-hidden="true"
          >
            <div
              className={`h-full origin-left transition-transform duration-150 ${
                isLightHud ? "bg-[#080808]" : "bg-[#F5F5F2]"
              }`}
              style={{ transform: `scaleX(${Math.max(0.06, progress)})` }}
            />
          </div>

          <div className="hidden items-center justify-between gap-4 px-6 py-3 md:flex lg:px-8">
            <div className="flex items-center gap-2">
              {CHAMBERS.map((chamber) => {
                const isActive = chamber.id === activeChamber;
                return (
                  <button
                    key={chamber.id}
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => onSelectChamber(chamber.id)}
                    className={`min-h-[44px] rounded-[2px] px-3.5 text-xs font-bold tracking-wide uppercase tabular-nums transition-colors ${
                      isActive ? btnSolidCls : btnOutlineCls
                    }`}
                  >
                    {chamber.code} {chamber.shortLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className={`hidden text-xs lg:inline ${mutedCls}`}>
                Scroll atau geser kiri ke kanan
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Ruang sebelumnya"
                  disabled={activeIdx === 0}
                  onClick={() => onStepChamber(-1)}
                  className={`min-h-[44px] min-w-[44px] rounded-[2px] px-3 text-sm font-bold disabled:opacity-40 ${btnOutlineCls}`}
                >
                  &lt;-
                </button>
                <button
                  type="button"
                  aria-label="Ruang berikutnya"
                  disabled={activeIdx === CHAMBERS.length - 1}
                  onClick={() => onStepChamber(1)}
                  className={`min-h-[44px] min-w-[44px] rounded-[2px] px-3 text-sm font-bold disabled:opacity-40 ${btnSolidCls}`}
                >
                  -&gt;
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-4 py-2.5 md:hidden">
            <button
              type="button"
              disabled={activeIdx === 0}
              onClick={() => onStepChamber(-1)}
              className={`min-h-[44px] rounded-[2px] px-3.5 text-xs font-bold disabled:opacity-40 ${btnOutlineCls}`}
            >
              Sebelumnya
            </button>
            <span className="text-xs font-bold tracking-wide uppercase tabular-nums">
              {activeMeta.code} {activeMeta.shortLabel}
            </span>
            <button
              type="button"
              disabled={activeIdx === CHAMBERS.length - 1}
              onClick={() => onStepChamber(1)}
              className={`min-h-[44px] rounded-[2px] px-3.5 text-xs font-bold disabled:opacity-40 ${btnSolidCls}`}
            >
              Berikutnya
            </button>
          </div>
        </nav>
      )}

      <dialog
        id="mobile-gallery-drawer"
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          onCloseMobileMenu();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) onCloseMobileMenu();
        }}
        aria-label="Menu navigasi galeri"
        className={`mobile-drawer fixed top-0 right-0 bottom-0 left-auto m-0 h-full max-h-none w-[min(86vw,340px)] flex-col justify-between p-5 ${drawerCls}`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-current/20 pb-4">
            <span className="font-display text-sm font-extrabold tracking-tight">
              NAVIGASI GALERI
            </span>
            <button
              type="button"
              onClick={onCloseMobileMenu}
              className={`min-h-[44px] rounded-[2px] px-3.5 text-xs font-bold ${
                siteTheme === "dark"
                  ? "border border-[#767676] bg-[#080808] text-[#F5F5F2]"
                  : "border border-[#6B6B66] bg-[#F4F4F0] text-[#080808]"
              }`}
            >
              Tutup
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            {CHAMBERS.map((chamber) => {
              const isActive = !flatMode && chamber.id === activeChamber;
              return (
                <button
                  key={chamber.id}
                  type="button"
                  onClick={() => {
                    onSelectChamber(chamber.id);
                    onCloseMobileMenu();
                  }}
                  className={`flex min-h-[48px] items-center justify-between rounded-[2px] px-4 text-left text-sm font-bold ${
                    isActive
                      ? siteTheme === "dark"
                        ? "bg-[#F5F5F2] text-[#080808]"
                        : "bg-[#080808] text-[#F4F4F0]"
                      : siteTheme === "dark"
                      ? "border border-[#767676] bg-[#080808] text-[#F5F5F2]"
                      : "border border-[#6B6B66] bg-[#F4F4F0] text-[#080808]"
                  }`}
                >
                  <span>
                    {chamber.code} {chamber.label}
                  </span>
                  <span className="text-[11px] font-semibold opacity-80">{chamber.axisHint}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 border-t border-current/20 pt-5">
          {!flatMode && (
            <button
              type="button"
              aria-pressed={paused}
              onClick={onTogglePaused}
              className={`min-h-[46px] rounded-[2px] px-4 text-left text-sm font-semibold ${
                siteTheme === "dark"
                  ? "border border-[#767676] bg-[#080808] text-[#F5F5F2]"
                  : "border border-[#6B6B66] bg-[#F4F4F0] text-[#080808]"
              }`}
            >
              {paused ? "Lanjutkan Animasi 3D" : "Jeda Animasi 3D"}
            </button>
          )}
          <button
            type="button"
            aria-pressed={flatMode}
            disabled={webglUnavailable && flatMode}
            onClick={() => {
              onToggleFlatMode();
              onCloseMobileMenu();
            }}
            className={`min-h-[46px] rounded-[2px] px-4 text-left text-sm font-semibold ${
              siteTheme === "dark"
                ? "border border-[#767676] bg-[#080808] text-[#F5F5F2]"
                : "border border-[#6B6B66] bg-[#F4F4F0] text-[#080808]"
            }`}
          >
            {flatMode ? "Kembali ke Galeri 3D" : "Beralih ke Mode Baca 2D"}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className={`min-h-[46px] rounded-[2px] px-4 text-left text-sm font-bold ${
              siteTheme === "dark"
                ? "bg-[#F5F5F2] text-[#080808]"
                : "bg-[#080808] text-[#F4F4F0]"
            }`}
          >
            {siteTheme === "dark" ? "Ubah Tema ke Terang" : "Ubah Tema ke Gelap"}
          </button>
        </div>
      </dialog>
    </>
  );
}
