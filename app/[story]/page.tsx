import Link from "next/link";
import { notFound } from "next/navigation";
import { getStoryBySlug, getEpisodesByStory, getAllStories } from "@/lib/content";
import type { Metadata } from "next";

export async function generateStaticParams() {
  return getAllStories().map((s) => ({ story: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ story: string }>;
}): Promise<Metadata> {
  const { story: slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) return {};

  return {
    title: story.title,
    description: story.description || `${story.title} 작품 페이지`,
  };
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ story: string }>;
}) {
  const { story: slug } = await params;
  const story = getStoryBySlug(slug);
  if (!story) notFound();

  const episodes = getEpisodesByStory(story);
  const firstEp = episodes[0];

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <header className="border-b border-border px-6 py-4 flex items-center gap-3">
        <Link href="/" className="text-muted hover:text-secondary font-sans text-sm transition-colors">
          DISnovel
        </Link>
        <span className="text-border2 font-sans text-sm">/</span>
        <span className="text-text font-sans text-sm">{story.title}</span>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-16">
        <div className="mb-12">
          {story.genre && (
            <div className="flex flex-wrap gap-2 mb-5">
              {story.genre.split(",").map((g) => (
                <span
                  key={g}
                  className="text-xs font-sans text-accent bg-accent-glow px-2.5 py-1 rounded-full"
                >
                  {g.trim()}
                </span>
              ))}
            </div>
          )}

          <h1 className="text-4xl font-serif font-bold text-text tracking-tight leading-tight mb-5">
            {story.title}
          </h1>

          {story.description && (
            <p className="text-secondary font-sans text-base leading-relaxed mb-8">
              {story.description}
            </p>
          )}

          {firstEp && (
            <Link
              href={`/${story.slug}/${encodeURIComponent(firstEp.slug)}`}
              className="inline-flex items-center gap-2 bg-accent text-white font-sans text-sm font-medium px-5 py-2.5 rounded-full transition-opacity hover:opacity-85"
            >
              처음부터 읽기
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
          )}
        </div>

        {episodes.length > 0 && (
          <section>
            <div className="border-t border-border pt-8">
              <p className="text-xs text-muted font-sans uppercase tracking-widest mb-5">
                목록 총 {episodes.length}화
              </p>
              <ol className="flex flex-col gap-1">
                {episodes.map((ep, i) => (
                  <li key={ep.slug}>
                    <Link
                      href={`/${story.slug}/${encodeURIComponent(ep.slug)}`}
                      className="group flex items-center justify-between py-3 px-4 rounded-lg transition-colors hover:bg-surface2 -mx-4"
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-xs text-muted font-sans w-5 text-right shrink-0">
                          {i + 1}
                        </span>
                        <span className="text-text font-serif text-[0.9375rem]">
                          {ep.title}
                        </span>
                      </div>
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        className="text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      >
                        <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-border px-6 py-6 text-center">
        <p className="text-xs text-muted font-sans">© 2025 시뮬라크 · DISnovel</p>
      </footer>
    </div>
  );
}
