import { PORTFOLIO_PROFILE } from "../data/portfolio";

export function Header() {
  return (
    <header className="header" data-header>
      <a href="#beranda" className="header-name">
        {PORTFOLIO_PROFILE.brandName}
      </a>
      <nav aria-label="Navigasi utama">
        <a href="#karya">Karya</a>
        <a href="#tentang">Tentang</a>
        <a href="#kontak">Kontak</a>
      </nav>
    </header>
  );
}
