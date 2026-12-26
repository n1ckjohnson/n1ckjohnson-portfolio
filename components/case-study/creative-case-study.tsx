import type { Project } from "@/content/projects";
import { CREATIVE_LAYOUTS, DEFAULT_LAYOUT } from "@/content/creative-layouts";
import { findMedia, mediaItem, workDir } from "@/lib/media";
import { Media } from "@/components/media/media";
import { MediaBlockView } from "@/components/case-study/media-block";
import { CASE_CURATION } from "@/content/case-study-curation";
import { CaseHeader, CaseSection, PlainList, Prose } from "@/components/case-study/parts";

/**
 * Template for the design case studies. Copy comes from content/projects.ts,
 * what is shown of it from content/case-study-curation.ts, and the media
 * arrangement from content/creative-layouts.ts. Text keeps to the reading
 * column. Media may use the wider stage.
 *
 * The work leads: summary and credits, the lead image, a short opening, the
 * project's media, then a few notes. No section is forced on every project.
 */
export function CreativeCaseStudy({ project, label }: { project: Project; label: string }) {
  const { slug, title } = project;
  const hero = findMedia(workDir(slug), "hero") ?? (project.heroMedia ? mediaItem(project.heroMedia.src) : null);
  const layout = CREATIVE_LAYOUTS[slug] ?? DEFAULT_LAYOUT;
  const curation = CASE_CURATION[slug];
  const showOpening = curation?.opening !== false;
  // Notes mix decisions (no full stop) and outcome sentences (full stop); as a list they read alike.
  const notes = (curation ? curation.notes : project.decisions).map((note) => note.replace(/\.$/, ""));

  return (
    <article>
      <CaseHeader
        label={label}
        title={title}
        summary={project.summary}
        meta={[
          { term: "Role", detail: project.role },
          { term: "With", detail: project.collaborators },
          { term: "Channels", detail: project.channels },
        ].filter((item) => item.detail)}
      />

      {hero ? (
        <div className="wide mt-10 sm:mt-12">
          <div className="overflow-hidden rounded-stage bg-surface">
            <Media item={hero} alt={project.heroMedia?.alt ?? `${title}, lead image`} sizes="(min-width: 1008px) 960px, 100vw" priority />
          </div>
        </div>
      ) : null}

      {showOpening ? (
        <CaseSection>
          <Prose paragraphs={project.opening.split("\n").filter(Boolean)} />
        </CaseSection>
      ) : null}

      <MediaBlockView block={layout.mid} slug={slug} title={title} />

      {notes.length > 0 ? (
        <CaseSection label="Notes">
          <PlainList items={notes} />
        </CaseSection>
      ) : null}

      <MediaBlockView block={layout.bottom} slug={slug} title={title} />

      {project.optionalExtension ? (
        <CaseSection>
          <Prose paragraphs={[project.optionalExtension]} />
        </CaseSection>
      ) : null}

      <MediaBlockView block={layout.closing} slug={slug} title={title} />
    </article>
  );
}
