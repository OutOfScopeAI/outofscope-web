import type { MetadataRoute } from "next";
import { getActiveTopics, getPosts } from "@/lib/posts";

const SITE = "https://outofscope.ai";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/about", ...getActiveTopics().map((t) => `/topics/${t}`)].map((p) => ({ url: SITE + p })),
    ...getPosts().map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.date })),
  ];
}
