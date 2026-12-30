import { getPosts } from "@/lib/posts";
import { TOPICS } from "@/lib/topics";

export const dynamic = "force-static";

const SITE = "https://outofscope.ai";

function escapeXml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function GET() {
  const posts = getPosts().slice(0, 30);

  const items = posts
    .map((p) => {
      const url = `${SITE}/blog/${p.slug}`;
      return `<item>
  <title>${escapeXml(p.title)}</title>
  <link>${url}</link>
  <guid>${url}</guid>
  <pubDate>${new Date(p.date).toUTCString()}</pubDate>
  <category>${escapeXml(TOPICS[p.topic].name)}</category>
  <description>${escapeXml(p.description)}</description>
</item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Out of Scope AI Labs</title>
    <link>${SITE}</link>
    <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Weekly AI news, AI use cases, and practical series on using AI well and running local LLMs.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
