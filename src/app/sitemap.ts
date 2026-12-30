import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/posts";
import { TOPIC_KEYS } from "@/lib/topics";

const SITE = "https://outofscope.ai";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/work", "/blog", "/origin", ...TOPIC_KEYS.map((t) => `/topics/${t}`)].map((p) => ({ url: SITE + p })),
    ...getPosts().map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.date })),
  ];
}
