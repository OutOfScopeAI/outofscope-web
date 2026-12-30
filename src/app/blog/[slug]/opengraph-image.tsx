import { notFound } from "next/navigation";
import { ogImage, ogSize } from "@/lib/ogImage";
import { getPost, getPosts } from "@/lib/posts";

export const alt = "Out of Scope AI Labs post";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

export default async function PostImage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return ogImage(post.title);
}
