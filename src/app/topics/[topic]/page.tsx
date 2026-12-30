import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import PostList from "@/components/PostList";
import { getActiveTopics, getPosts } from "@/lib/posts";
import { TOPICS, isTopic } from "@/lib/topics";

export const dynamicParams = false;

export function generateStaticParams() {
  return getActiveTopics().map((topic) => ({ topic }));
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

  return (
    <>
      <Header />
      <main className="wrap">
        <div className="prose">
          <h1>{TOPICS[topic].name}</h1>
          <p>{TOPICS[topic].short}</p>
        </div>
        <PostList posts={getPosts().filter((p) => p.topic === topic)} />
      </main>
    </>
  );
}
