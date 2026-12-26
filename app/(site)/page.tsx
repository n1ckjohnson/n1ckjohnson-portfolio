import Link from "next/link";
import { about, currently, education, identity, previously } from "@/content/profile";
import { RevealImage } from "@/components/media/reveal-image";
import { MoreInfo } from "@/components/site/more-info";
import { linkPreview } from "@/components/site/link-preview-attr";
import { listProjects } from "@/lib/creative-technology/projects";
import { homeEntries, workHref } from "@/lib/portfolio";
import { findMedia, workDir } from "@/lib/media";

/**
 * The homepage: a name, one sentence, and a list of projects.
 *
 * Two lists follow the introduction, kept apart: the Creative technology
 * systems as a plain list of names, then the Creative projects as a grid of
 * thumbnails, always shown. "More info" under the sentence opens in place.
 */
export default function HomePage() {
  const projects = listProjects();

  const work = homeEntries.map((entry) => ({
    slug: entry.slug,
    href: workHref(entry.slug),
    title: entry.title,
    label: entry.label,
    thumb: findMedia(workDir(entry.slug), "thumb") ?? findMedia(workDir(entry.slug), "hero"),
  }));

  return (
    <div className="home col pt-10 sm:pt-20">
      <header>
        <h1 className="text-ink">{identity.name}</h1>
        <p className="text-ink-2">{identity.role}</p>
      </header>

      <section id="more-info" className="mt-8 scroll-mt-10" aria-label="About">
        <p>
          I&rsquo;m a designer with the{" "}
          <a href={identity.employer.href} target="_blank" rel="noreferrer" className="link" {...linkPreview("jaguars")}>
            {identity.employer.name}
          </a>
          , working on fan-facing creative and the production systems behind it.
        </p>

        <MoreInfo>
          <p className="pt-4">{about}</p>

          <h2 className="label mt-8">Currently</h2>
          <div className="mt-3">
            <p>{currently.role}</p>
            <p className="text-ink-2">
              {currently.organization} · <span className="whitespace-nowrap">{currently.dates}</span>
            </p>
          </div>

          <h2 className="label mt-6">Previously</h2>
          <ul>
            {previously.map((item) => (
              <li key={item.role} className="mt-3">
                <p>{item.role}</p>
                <p className="text-ink-2">{item.dates}</p>
              </li>
            ))}
          </ul>

          <h2 className="label mt-8">Education</h2>
          <ul>
            {education.map((item) => (
              <li key={item.school} className="mt-3">
                <p>{item.school}</p>
                <p className="text-ink-2">{[item.degree, item.detail, item.dates].filter(Boolean).join(" · ")}</p>
              </li>
            ))}
          </ul>
        </MoreInfo>
      </section>

      <section className="spaced" aria-labelledby="creative-technology">
        <h2 id="creative-technology" className="label">
          Creative technology
        </h2>
        <ul className="links mt-3">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link href={project.href}>{project.title}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="design" className="spaced scroll-mt-10" aria-labelledby="creative-projects">
        <h2 id="creative-projects" className="label">
          Creative projects
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-5 sm:gap-y-8">
          {work.map((item) => (
            <li key={item.slug}>
              <Link href={item.href} className="group block rounded-s">
                <span className="relative block aspect-video overflow-hidden rounded-s bg-surface">
                  {item.thumb ? (
                    <RevealImage
                      src={item.thumb.src}
                      alt=""
                      fill
                      sizes="(min-width: 640px) 280px, 45vw"
                      className="object-cover transition-opacity duration-base ease-out group-hover:opacity-90"
                    />
                  ) : null}
                </span>
                <span className="mt-2.5 block text-small text-ink">{item.title}</span>
                <span className="block text-small text-ink-2">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
