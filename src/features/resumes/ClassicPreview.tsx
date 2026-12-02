import { isSafeHttpUrl } from './schemas';
import type { ResumeContent } from './types';

interface ClassicPreviewProps {
  content: ResumeContent;
  compact?: boolean;
}

export function ClassicPreview({ content, compact = false }: ClassicPreviewProps) {
  const {
    personal,
    summary,
    education,
    skills,
    projects,
    workExperience,
    certifications,
  } = content;

  const contactItems = [
    personal.email.trim(),
    personal.phone.trim(),
    personal.location.trim(),
  ].filter(Boolean);

  const safePortfolioUrl =
    personal.portfolioUrl.trim() && isSafeHttpUrl(personal.portfolioUrl)
      ? personal.portfolioUrl.trim()
      : '';

  const visibleEducation = education.filter(
    (item) =>
      item.institution.trim() ||
      item.degree.trim() ||
      item.graduationYear.trim(),
  );

  const visibleSkills = skills.map((s) => s.trim()).filter(Boolean);

  const visibleProjects = projects.filter(
    (item) => item.name.trim() || item.description.trim() || item.url.trim(),
  );

  const visibleWork = workExperience.filter(
    (item) =>
      item.organization.trim() ||
      item.role.trim() ||
      item.dates.trim() ||
      item.description.trim(),
  );

  const visibleCertifications = certifications.filter(
    (item) =>
      item.name.trim() ||
      item.issuer.trim() ||
      item.year.trim() ||
      item.url.trim(),
  );

  const hasAnyContent =
    personal.fullName.trim() ||
    contactItems.length > 0 ||
    safePortfolioUrl ||
    summary.trim() ||
    visibleEducation.length > 0 ||
    visibleSkills.length > 0 ||
    visibleProjects.length > 0 ||
    visibleWork.length > 0 ||
    visibleCertifications.length > 0;

  return (
    <article
      aria-label="Classic resume preview"
      className={`rounded-xl border border-divider bg-paper text-aubergine ${
        compact ? 'p-5 text-xs sm:p-6' : 'p-6 text-sm sm:p-8'
      }`}
    >
      {!hasAnyContent ? (
        <p className="py-12 text-center text-sm text-muted-ink">
          Start filling in your details to see your live Classic resume preview.
        </p>
      ) : (
        <div className="space-y-5">
          <header className="border-b border-divider pb-4">
            <h2
              className={
                compact
                  ? 'text-xl font-bold tracking-tight text-aubergine'
                  : 'text-2xl font-bold tracking-tight text-aubergine'
              }
            >
              {personal.fullName.trim() || 'Your Name'}
            </h2>
            {(contactItems.length > 0 || safePortfolioUrl) && (
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-ink">
                {contactItems.map((item, idx) => (
                  <span key={`${item}-${idx}`}>
                    {idx > 0 ? '· ' : ''}
                    {item}
                  </span>
                ))}
                {safePortfolioUrl ? (
                  <span>
                    {contactItems.length > 0 ? '· ' : ''}
                    <a
                      href={safePortfolioUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="underline decoration-control-border underline-offset-2 hover:text-aubergine"
                    >
                      {safePortfolioUrl}
                    </a>
                  </span>
                ) : null}
              </p>
            )}
          </header>

          {summary.trim() ? (
            <section aria-label="Professional summary" className="space-y-1.5">
              <h3 className="border-b border-divider pb-1 text-xs font-semibold tracking-wider text-muted-ink uppercase">
                Professional Summary
              </h3>
              <p className="leading-relaxed text-aubergine">{summary.trim()}</p>
            </section>
          ) : null}

          {visibleWork.length > 0 ? (
            <section aria-label="Work experience" className="space-y-2.5">
              <h3 className="border-b border-divider pb-1 text-xs font-semibold tracking-wider text-muted-ink uppercase">
                Work Experience
              </h3>
              <ul className="space-y-3">
                {visibleWork.map((entry) => (
                  <li key={entry.id} className="space-y-1">
                    <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline">
                      <p className="font-semibold text-aubergine">
                        {entry.role.trim() || 'Role'}
                        {entry.organization.trim()
                          ? ` · ${entry.organization.trim()}`
                          : ''}
                      </p>
                      {entry.dates.trim() ? (
                        <p className="shrink-0 text-muted-ink">
                          {entry.dates.trim()}
                        </p>
                      ) : null}
                    </div>
                    {entry.description.trim() ? (
                      <p className="leading-relaxed text-aubergine">
                        {entry.description.trim()}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {visibleEducation.length > 0 ? (
            <section aria-label="Education" className="space-y-2.5">
              <h3 className="border-b border-divider pb-1 text-xs font-semibold tracking-wider text-muted-ink uppercase">
                Education
              </h3>
              <ul className="space-y-2">
                {visibleEducation.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline"
                  >
                    <div>
                      <p className="font-semibold text-aubergine">
                        {entry.institution.trim() || 'Institution'}
                      </p>
                      {entry.degree.trim() ? (
                        <p className="text-muted-ink">{entry.degree.trim()}</p>
                      ) : null}
                    </div>
                    {entry.graduationYear.trim() ? (
                      <p className="shrink-0 text-muted-ink">
                        {entry.graduationYear.trim()}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {visibleSkills.length > 0 ? (
            <section aria-label="Skills" className="space-y-1.5">
              <h3 className="border-b border-divider pb-1 text-xs font-semibold tracking-wider text-muted-ink uppercase">
                Skills
              </h3>
              <p className="leading-relaxed text-aubergine">
                {visibleSkills.join(' · ')}
              </p>
            </section>
          ) : null}

          {visibleProjects.length > 0 ? (
            <section aria-label="Projects" className="space-y-2.5">
              <h3 className="border-b border-divider pb-1 text-xs font-semibold tracking-wider text-muted-ink uppercase">
                Projects
              </h3>
              <ul className="space-y-3">
                {visibleProjects.map((project) => {
                  const safeUrl =
                    project.url.trim() && isSafeHttpUrl(project.url)
                      ? project.url.trim()
                      : '';
                  return (
                    <li key={project.id} className="space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-semibold text-aubergine">
                          {project.name.trim() || 'Untitled project'}
                        </p>
                        {safeUrl ? (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-xs text-muted-ink underline decoration-control-border underline-offset-2 hover:text-aubergine"
                          >
                            {safeUrl}
                          </a>
                        ) : null}
                      </div>
                      {project.description.trim() ? (
                        <p className="leading-relaxed text-aubergine">
                          {project.description.trim()}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {visibleCertifications.length > 0 ? (
            <section aria-label="Certifications" className="space-y-2">
              <h3 className="border-b border-divider pb-1 text-xs font-semibold tracking-wider text-muted-ink uppercase">
                Certifications
              </h3>
              <ul className="space-y-2">
                {visibleCertifications.map((cert) => {
                  const safeUrl =
                    cert.url.trim() && isSafeHttpUrl(cert.url)
                      ? cert.url.trim()
                      : '';
                  return (
                    <li
                      key={cert.id}
                      className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline"
                    >
                      <div>
                        <p className="font-semibold text-aubergine">
                          {cert.name.trim() || 'Certification'}
                        </p>
                        {cert.issuer.trim() ? (
                          <p className="text-muted-ink">{cert.issuer.trim()}</p>
                        ) : null}
                        {safeUrl ? (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-xs text-muted-ink underline decoration-control-border underline-offset-2 hover:text-aubergine"
                          >
                            {safeUrl}
                          </a>
                        ) : null}
                      </div>
                      {cert.year.trim() ? (
                        <p className="shrink-0 text-muted-ink">
                          {cert.year.trim()}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </article>
  );
}
