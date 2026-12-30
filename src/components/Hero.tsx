import { PORTFOLIO_PROFILE as profile } from "../data/portfolio";

export function Hero() {
  return (
    <section id="beranda" className="hero" data-hero>
      <div className="hero-portrait" data-hero-portrait>
        <img
          src={profile.portraitSrc}
          alt={profile.portraitAlt}
          width={profile.portraitWidth}
          height={profile.portraitHeight}
          fetchPriority="high"
        />
      </div>

      {/* Cahaya jendela, meneruskan pantulan cahaya di sisi kanan foto */}
      <div className="sun" data-sun aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="hero-copy" data-hero-copy>
        <h1 className="hero-name lit" data-hero-name>
          Atnan Septian
          <br />
          Wijanarko
        </h1>
        <div className="hero-intro" data-hero-intro>
          <p>
            <strong>{profile.role}.</strong> {profile.heroIntro}
          </p>
          <a href="#karya" className="link">
            Lihat karya
          </a>
        </div>
      </div>
    </section>
  );
}
