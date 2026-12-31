import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import Tweet from "@/components/Tweet";
import Feedback from "@/components/Feedback";
import Header from "@/components/Header";
import { formatDate } from "@/lib/formatDate";
import { getPost, getPosts } from "@/lib/posts";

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
    <>
      <Header />
      <main>
        <article className="wrap prose">
          <h1>{post.title}</h1>
          <p className="standfirst">{post.description}</p>
          <p className="byline">
            By Out of Scope AI Labs, <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
          <MDXRemote
            source={post.content}
            components={{ Tweet }}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          />
          <Feedback slug={post.slug} title={post.title} />
        </article>
      </main>
    </>
  );
}
