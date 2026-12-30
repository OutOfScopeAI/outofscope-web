import Link from "next/link";
import type { Metadata } from "next";
import PostList from "@/components/PostList";
import { getPosts } from "@/lib/posts";
import { TOPICS, TOPIC_KEYS } from "@/lib/topics";

export const metadata: Metadata = {
  title: "Blog",
  description: "Weekly AI news, AI use cases, and practical series on using AI well and running local LLMs.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 900 }}>
        <h1 className="pageTitle">Blog</h1>
        <nav className="topicNav" aria-label="Topics">
          {TOPIC_KEYS.map((key) => (
            <Link key={key} href={`/topics/${key}`} className="textLink">
              {TOPICS[key].name}
            </Link>
          ))}
        </nav>
        <PostList posts={getPosts()} />
      </div>
    </section>
  );
}
