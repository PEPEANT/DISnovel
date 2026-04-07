import fs from "fs";
import path from "path";

const STORIES_DIR = path.join(process.cwd(), "작품들");

const PRIORITY_MAP: Record<string, number> = {
  "첫 번째": 1,
  "두 번째": 2,
  "세 번째": 3,
  "네 번째": 4,
  "다섯 번째": 5,
};

export interface Story {
  slug: string;
  title: string;
  genre: string;
  description: string;
  status: string;
  priority: number;
  folderName: string;
}

export interface Episode {
  slug: string;
  title: string;
  order: number;
}

export interface EpisodeWithContent extends Episode {
  content: string;
  storyTitle: string;
  storySlug: string;
  prevEpisode: Episode | null;
  nextEpisode: Episode | null;
}

function parseField(content: string, field: string): string {
  const m = content.match(new RegExp(`- ${field}: \`?(.+?)\`?\\s*$`, "m"));
  return m ? m[1].trim() : "";
}

function parseDescription(content: string): string {
  const m = content.match(/## 작품 한 줄 설명\n+([\s\S]+?)(\n##|$)/);
  return m ? m[1].trim().replace(/\n/g, " ") : "";
}

function episodeOrder(filename: string): number {
  const name = filename.replace(".md", "");
  if (name === "프롤로그") return 0;
  const m = name.match(/^(\d+)화/);
  return m ? parseInt(m[1]) : 99;
}

export function getAllStories(): Story[] {
  if (!fs.existsSync(STORIES_DIR)) return [];

  const entries = fs
    .readdirSync(STORIES_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory());

  const stories: Story[] = entries
    .map((d) => {
      const gaejo = path.join(STORIES_DIR, d.name, "개요.md");
      if (!fs.existsSync(gaejo)) return null;
      const content = fs.readFileSync(gaejo, "utf-8");

      const slug = parseField(content, "내부 슬러그");
      if (!slug) return null;

      const title = parseField(content, "작품명");
      const genre = parseField(content, "장르");
      const status = parseField(content, "현재 상태");
      const priorityStr = parseField(content, "우선순위");
      const description = parseDescription(content);
      const priority = PRIORITY_MAP[priorityStr] ?? 99;

      return { slug, title, genre, description, status, priority, folderName: d.name };
    })
    .filter(Boolean) as Story[];

  return stories.sort((a, b) => a.priority - b.priority);
}

export function getStoryBySlug(slug: string): Story | null {
  return getAllStories().find((s) => s.slug === slug) ?? null;
}

export function getEpisodesByStory(story: Story): Episode[] {
  const epDir = path.join(STORIES_DIR, story.folderName, "회차");
  if (!fs.existsSync(epDir)) return [];

  return fs
    .readdirSync(epDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => ({
      slug: f.replace(".md", ""),
      title: f.replace(".md", ""),
      order: episodeOrder(f),
    }))
    .sort((a, b) => a.order - b.order);
}

export function getEpisodeContent(
  story: Story,
  episodeSlug: string
): EpisodeWithContent | null {
  const epDir = path.join(STORIES_DIR, story.folderName, "회차");
  const filePath = path.join(epDir, `${episodeSlug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf-8");

  // Strip authoring metadata sections, keep only narrative content
  const content = raw
    .replace(/^# .+\n/, "")                          // remove title heading
    .replace(/## 이번 화 목표[\s\S]+?(?=## 본문)/, "") // strip 목표 section
    .replace(/^## 본문\n/, "")                        // strip 본문 header
    .replace(/## 수정 메모[\s\S]+$/m, "")              // strip 수정 메모
    .trim();

  const episodes = getEpisodesByStory(story);
  const currentIndex = episodes.findIndex((e) => e.slug === episodeSlug);

  return {
    slug: episodeSlug,
    title: episodeSlug,
    order: episodeOrder(`${episodeSlug}.md`),
    content,
    storyTitle: story.title,
    storySlug: story.slug,
    prevEpisode: currentIndex > 0 ? episodes[currentIndex - 1] : null,
    nextEpisode:
      currentIndex < episodes.length - 1 ? episodes[currentIndex + 1] : null,
  };
}
