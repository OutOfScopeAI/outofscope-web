import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { TOPICS, isTopic, type TopicKey } from "@/lib/topics";

const CONTENT_PATH = path.join(process.cwd(), "content", "blog");
const IMAGE_PATH = path.join(process.cwd(), "public", "images");

export type PostImage = { src: string; alt: string; caption?: string; width: number; height: number };

export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  topic: TopicKey;
  image?: PostImage;
  content: string;
};

// YAML turns an unquoted date into a Date object and leaves a quoted one as text.
function toISODate(value: unknown, file: string): string {
  const d = value instanceof Date ? value : new Date(String(value ?? ""));
  if (Number.isNaN(d.getTime())) throw new Error(`${file}: missing or invalid "date"`);
  return d.toISOString().slice(0, 10);
}

/** Optional main image: "image" (a PNG in /images/), "imageAlt" and "imageCaption". */
function toImage(data: Record<string, unknown>, file: string): PostImage | undefined {
  if (!data.image) return undefined;
  const src = String(data.image);
  if (path.posix.dirname(src) !== "/images") throw new Error(`${file}: "image" must be in /images/`);
  if (!data.imageAlt) throw new Error(`${file}: "image" needs "imageAlt"`);

  const png = fs.readFileSync(path.join(IMAGE_PATH, path.basename(src)));
  if (png.toString("latin1", 1, 4) !== "PNG") throw new Error(`${file}: "image" must be a PNG`);

  return {
    src,
    alt: String(data.imageAlt),
    caption: data.imageCaption ? String(data.imageCaption) : undefined,
    // A PNG keeps its size at a fixed place at the start of the file.
    width: png.readUInt32BE(16),
    height: png.readUInt32BE(20),
  };
}

/** Published posts, newest first. Drafts (published: false) never leave this function. */
export function getPosts(): Post[] {
  if (!fs.existsSync(CONTENT_PATH)) return [];

  return fs
    .readdirSync(CONTENT_PATH)
    .filter((file) => file.endsWith(".mdx"))
    .flatMap((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(CONTENT_PATH, file), "utf8"));
      if (data.published === false) return [];
      if (!isTopic(data.category)) throw new Error(`${file}: unknown category "${data.category}"`);

      return [
        {
          slug: file.replace(/\.mdx$/, ""),
          title: String(data.title),
          description: String(data.description ?? ""),
          date: toISODate(data.date, file),
          topic: data.category,
          image: toImage(data, file),
          content,
        },
      ];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug);
}

/** Topics with at least one published post. */
export function getActiveTopics(): TopicKey[] {
  const used = new Set(getPosts().map((p) => p.topic));
  return (Object.keys(TOPICS) as TopicKey[]).filter((key) => used.has(key));
}
