import { notFound } from "next/navigation";
import { ogImage, ogSize } from "@/lib/ogImage";
import { getPost, getPosts } from "@/lib/posts";
import { TOPICS } from "@/lib/topics";

export const alt = "Out of Scope AI Labs blog post";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export default async function PostImage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return ogImage({ kicker: TOPICS[post.topic].name, title: post.title });
}
