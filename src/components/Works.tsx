import { PORTFOLIO_PROFILE, SELECTED_PROJECTS } from "../data/portfolio";

export function Works() {
  return (
    <section id="karya" className="works" aria-labelledby="karya-judul">
      <h2 id="karya-judul" className="section-title lit" data-lit>
        Karya pilihan
      </h2>

      {SELECTED_PROJECTS.map((project) => (
        <article key={project.id} id={project.id} className="work" data-work data-tint={project.tint}>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="work-frame"
            data-frame
            tabIndex={-1}
            aria-hidden="true"
          >
            <img src={project.imageSrc} alt="" width={1380} height={862} loading="lazy" />
          </a>
          <div className="work-copy">
            <h3 className="work-title lit" data-lit>
              {project.title}
            </h3>
            <div data-soft>
              <p className="work-meta">
                {project.year}
                {project.role ? ` (${project.role})` : ""}
              </p>
              <p>{project.summary}</p>
              <p className="work-meta">{project.stack}</p>
              <p className="work-links">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link"
                  aria-label={`${project.liveLabel} ${project.title}`}
                >
                  {project.liveLabel}
                </a>
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link"
                    aria-label={`Kode ${project.title} di GitHub`}
                  >
                    Kode di GitHub
                  </a>
                )}
              </p>
            </div>
          </div>
        </article>
      ))}

      <p className="works-more" data-soft>
        <a href={PORTFOLIO_PROFILE.githubUrl} target="_blank" rel="noreferrer" className="link">
          Proyek lain ada di GitHub
        </a>
      </p>
    </section>
  );
}
