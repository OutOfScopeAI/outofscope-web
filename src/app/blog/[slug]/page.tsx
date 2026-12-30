import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import Tweet from "@/components/Tweet";
import WorkCTA from "@/components/WorkCTA";
import { formatDate } from "@/lib/formatDate";
import { getPost, getPosts } from "@/lib/posts";
import { TOPICS } from "@/lib/topics";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

// Gives each post its own title, text and link when it is shared on LinkedIn or X.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const { title, description, date, slug } = post;
  const url = `/blog/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: "Out of Scope AI Labs", title, description, publishedTime: date },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  return (
    <article className="container prose" style={{ maxWidth: 760, paddingTop: 48, paddingBottom: 72 }}>
      <p style={{ margin: 0, fontSize: 14, color: "var(--muted)" }}>
        <Link href={`/topics/${post.topic}`} className="textLink">
          {TOPICS[post.topic].name}
        </Link>
        {" · "}
        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </p>
      <h1 style={{ margin: "10px 0 8px", fontSize: 38, lineHeight: 1.12, letterSpacing: "-0.03em" }}>
        {post.title}
      </h1>
      <p style={{ margin: "0 0 28px", color: "var(--muted)", fontSize: 18 }}>{post.description}</p>

      <MDXRemote source={post.content} components={{ Tweet }} />

      <WorkCTA />
    </article>
  );
}
