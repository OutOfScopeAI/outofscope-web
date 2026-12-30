import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PostList from "@/components/PostList";
import WorkCTA from "@/components/WorkCTA";
import { getPosts } from "@/lib/posts";
import { TOPICS, TOPIC_KEYS, isTopic } from "@/lib/topics";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPIC_KEYS.map((topic) => ({ topic }));
}

type Props = { params: Promise<{ topic: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic } = await params;
  if (!isTopic(topic)) return {};
  return {
    title: TOPICS[topic].name,
    description: TOPICS[topic].short,
    alternates: { canonical: `/topics/${topic}` },
  };
}

export default async function TopicPage({ params }: Props) {
  const { topic } = await params;
  if (!isTopic(topic)) notFound();

  const { name, short, outlineTitle, outline } = TOPICS[topic];
  const posts = getPosts().filter((p) => p.topic === topic);

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 900 }}>
        <h1 className="pageTitle">{name}</h1>
        <p className="sectionLead">{short}</p>

        {posts.length > 0 ? <PostList posts={posts} /> : null}

        {outline.length > 0 ? (
          <>
            <h2 className="sectionTitle" style={{ marginTop: posts.length > 0 ? 56 : 0 }}>
              {outlineTitle}
            </h2>
            <ol className="steps">
              {outline.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </>
        ) : null}

        {posts.length === 0 ? (
          <p style={{ color: "var(--muted)" }}>The first one is coming soon.</p>
        ) : null}

        <WorkCTA />
      </div>
    </section>
  );
}
