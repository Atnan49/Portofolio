import { PORTFOLIO_PROFILE as profile, STACK_CATEGORIES } from "../data/portfolio";

export function About() {
  return (
    <section id="tentang" className="about" data-about>
      <h2 className="about-lead lit" data-lit>
        {profile.aboutLead}
      </h2>
      <div className="about-body">
        <p data-soft>{profile.aboutBody}</p>
        <dl data-soft>
          {STACK_CATEGORIES.map((category) => (
            <div key={category.title}>
              <dt>{category.title}</dt>
              <dd>{category.items}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
