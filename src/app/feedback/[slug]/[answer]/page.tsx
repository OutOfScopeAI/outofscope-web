import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import { getPost, getPosts } from "@/lib/posts";

export const dynamicParams = false;

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

export function generateStaticParams() {
  return getPosts().flatMap((p) => ["yes", "no"].map((answer) => ({ slug: p.slug, answer })));
}

export default async function FeedbackPage({ params }: { params: Promise<{ slug: string; answer: string }> }) {
  const { slug, answer } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const useful = answer === "yes";
  const subject = encodeURIComponent(`${useful ? "Useful" : "Not useful"}: ${post.title}`);

  return (
    <>
      <Header />
      <main className="wrap prose">
        <h1>{useful ? "Good to know, thank you." : "Thank you for saying so."}</h1>
        <p>
          {useful ? "What should we look into next? " : "What was missing or wrong? "}
          <a href={`mailto:hello@outofscope.ai?subject=${subject}`}>Write us one line</a>.
        </p>
        <p>
          <Link href={`/blog/${slug}`}>Back to the article</Link>
        </p>
      </main>
    </>
  );
}
