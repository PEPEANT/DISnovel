import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getStoryBySlug,
  getEpisodesByStory,
  getEpisodeContent,
  getAllStories,
} from "@/lib/content";
import type { Metadata } from "next";

export async function generateStaticParams() {
  const params: { story: string; episode: string }[] = [];
  for (const story of getAllStories()) {
    for (const ep of getEpisodesByStory(story)) {
      params.push({ story: story.slug, episode: ep.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ story: string; episode: string }>;
}): Promise<Metadata> {
  const { story: slug, episode: epSlug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) return {};

  return {
    title: `${story.title} · ${epSlug}`,
    description: `${story.title}의 ${epSlug} 페이지`,
  };
}

function renderParagraphs(content: string) {
  return content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, i) => (
      <p key={i} className="mb-[1.7em] last:mb-0 leading-[2.05] text-text">
        {block.split("\n").map((line, j, arr) => (
          <span key={j}>
            {line}
            {j < arr.length - 1 && <br />}
          </span>
        ))}
      </p>
    ));
}

export default async function EpisodePage({
  params,
}: {
  params: Promise<{ story: string; episode: string }>;
}) {
  const { story: slug, episode: epSlugRaw } = await params;
  const epSlug = decodeURIComponent(epSlugRaw);

  const story = getStoryBySlug(slug);
  if (!story) notFound();

  const ep = getEpisodeContent(story, epSlug);
  if (!ep) notFound();

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <header className="border-b border-border px-6 py-4 flex items-center gap-2 text-sm font-sans">
        <Link href="/" className="text-muted hover:text-secondary transition-colors">
          DISnovel
        </Link>
        <span className="text-border2">/</span>
        <Link
          href={`/${story.slug}`}
          className="text-muted hover:text-secondary transition-colors"
        >
          {story.title}
        </Link>
        <span className="text-border2">/</span>
        <span className="text-secondary">{ep.title}</span>
      </header>

      <main className="flex-1 w-full">
        <article className="max-w-[680px] mx-auto px-6 py-16">
          <div className="mb-12 pb-8 border-b border-border">
            <p className="text-xs text-muted font-sans uppercase tracking-widest mb-3">
              {story.title}
            </p>
            <h1 className="text-2xl font-serif font-bold text-text tracking-tight">
              {ep.title}
            </h1>
          </div>

          <div className="font-serif text-[1.0625rem] prose-novel">
            {renderParagraphs(ep.content)}
          </div>
        </article>

        <nav className="max-w-[680px] mx-auto px-6 pb-16 pt-8 border-t border-border mt-8">
          <div className="flex items-center justify-between gap-4">
            {ep.prevEpisode ? (
              <Link
                href={`/${story.slug}/${encodeURIComponent(ep.prevEpisode.slug)}`}
                className="group flex items-center gap-2 text-secondary hover:text-text font-sans text-sm transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="transition-transform group-hover:-translate-x-0.5">
                  <path d="M11 7H3M6.5 3.5L3 7l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {ep.prevEpisode.title}
              </Link>
            ) : (
              <Link
                href={`/${story.slug}`}
                className="group flex items-center gap-2 text-muted hover:text-secondary font-sans text-sm transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="transition-transform group-hover:-translate-x-0.5">
                  <path d="M11 7H3M6.5 3.5L3 7l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                목록으로
              </Link>
            )}

            {ep.nextEpisode ? (
              <Link
                href={`/${story.slug}/${encodeURIComponent(ep.nextEpisode.slug)}`}
                className="group flex items-center gap-2 text-secondary hover:text-text font-sans text-sm transition-colors"
              >
                {ep.nextEpisode.title}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="transition-transform group-hover:translate-x-0.5">
                  <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
            ) : (
              <span className="text-xs text-muted font-sans">마지막 화</span>
            )}
          </div>
        </nav>
      </main>

      <footer className="border-t border-border px-6 py-6 text-center">
        <p className="text-xs text-muted font-sans">© 2025 시뮬라크 · DISnovel</p>
      </footer>
    </div>
  );
}
