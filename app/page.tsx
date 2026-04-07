import Link from "next/link";
import { getStoryBySlug, getEpisodesByStory } from "@/lib/content";

export default function HomePage() {
  const story = getStoryBySlug("simulac");
  const episodes = story ? getEpisodesByStory(story) : [];
  const firstEp = episodes[0] ?? null;
  const latestEp = episodes[episodes.length - 1] ?? null;

  return (
    <div className="min-h-screen bg-bg flex flex-col">

      {/* Hero */}
      <main className="flex-1 flex flex-col">
        <section className="relative flex flex-col items-center justify-center px-6 py-36 sm:py-48 text-center overflow-hidden">

          {/* 상단 퍼플 글로우 */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(124,106,245,0.13),transparent)]" />

          {/* 하단 페이드 */}
          <div className="pointer-events-none absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-bg to-transparent" />

          <div className="relative z-10 max-w-xl mx-auto space-y-8">

            {/* 장르 라벨 */}
            <div className="flex items-center justify-center gap-3">
              <span className="h-px w-6 bg-accent opacity-50" />
              <p className="text-xs font-sans uppercase tracking-[0.32em] text-accent opacity-80">
                연재 중 &nbsp;·&nbsp; 철학 SF
              </p>
              <span className="h-px w-6 bg-accent opacity-50" />
            </div>

            {/* 제목 */}
            <h1 className="font-serif text-6xl sm:text-7xl font-bold tracking-tight text-text leading-none">
              시뮬라크
            </h1>

            {/* 한 줄 훅 */}
            <p className="font-sans text-sm sm:text-base leading-8 text-secondary">
              2035년, 그가 만든 세계가 인간을 지웠다.
              <br />
              설계자는 죽었고, 2025년으로 돌아왔다.
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              {firstEp && (
                <Link
                  href={`/simulac/${encodeURIComponent(firstEp.slug)}`}
                  className="inline-flex items-center gap-2.5 bg-accent text-white font-sans text-sm font-medium px-7 py-3 rounded-full transition-opacity hover:opacity-85"
                >
                  프롤로그부터 읽기
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                    <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              )}
              {latestEp && latestEp.slug !== firstEp?.slug && (
                <Link
                  href={`/simulac/${encodeURIComponent(latestEp.slug)}`}
                  className="inline-flex items-center gap-2 border border-border2 text-secondary font-sans text-sm px-6 py-3 rounded-full transition-colors hover:border-accent hover:text-accent"
                >
                  최신 화 보기
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* 회차 목록 */}
        {episodes.length > 0 && (
          <section className="max-w-lg mx-auto w-full px-6 pb-28">
            <div className="border-t border-border pt-10">
              <p className="text-xs text-muted font-sans uppercase tracking-[0.28em] mb-7">
                목록 &nbsp;·&nbsp; {episodes.length}화
              </p>
              <ol className="flex flex-col">
                {episodes.map((ep, i) => (
                  <li key={ep.slug}>
                    <Link
                      href={`/simulac/${encodeURIComponent(ep.slug)}`}
                      className="group flex items-center justify-between py-4 border-b border-border transition-colors hover:border-border2"
                    >
                      <div className="flex items-center gap-5">
                        <span className="text-xs text-muted font-sans w-5 text-right shrink-0 tabular-nums">
                          {i === 0 ? "P" : i}
                        </span>
                        <span className="font-serif text-[0.9375rem] text-text group-hover:text-accent transition-colors">
                          {ep.title}
                        </span>
                      </div>
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 14 14"
                        fill="none"
                        className="text-muted opacity-0 group-hover:opacity-100 group-hover:text-accent transition-all shrink-0"
                      >
                        <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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
        <p className="text-xs text-muted font-sans">© 2026 시뮬라크</p>
      </footer>
    </div>
  );
}
