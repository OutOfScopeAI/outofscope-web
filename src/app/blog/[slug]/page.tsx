import type { Metadata } from "next";
import Image from "next/image";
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
  const { title, description, date, slug, image } = post;
  const url = `/blog/${slug}`;
  // Images set here win over opengraph-image.tsx, which makes the share picture for posts without one.
  const images = image && { images: [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", url, siteName: "Out of Scope AI Labs", title, description, publishedTime: date, ...images },
    twitter: { card: "summary_large_image", title, description, ...images },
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
          {post.image && (
            <figure className="lead">
              <Image
                src={post.image.src}
                alt={post.image.alt}
                width={post.image.width}
                height={post.image.height}
                sizes="(max-width: 728px) calc(100vw - 48px), 680px"
                preload
              />
              {post.image.caption && <figcaption>{post.image.caption}</figcaption>}
            </figure>
          )}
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
