import Link from "next/link";
import Hero from "@/components/Hero";
import PostList from "@/components/PostList";
import Services from "@/components/Services";
import TopicList from "@/components/TopicList";
import { getPosts } from "@/lib/posts";

const wrap = { maxWidth: 900 };
const block = { paddingTop: 48, paddingBottom: 24 };

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="section" style={block}>
        <div className="container" style={wrap}>
          <h2 className="sectionTitle">What we publish</h2>
          <TopicList />
        </div>
      </section>

      <section className="section" style={block}>
        <div className="container" style={wrap}>
          <div className="sectionHead">
            <h2 className="sectionTitle">Latest posts</h2>
            <Link href="/blog" className="textLink">
              All posts
            </Link>
          </div>
          <PostList posts={getPosts().slice(0, 3)} />
        </div>
      </section>

      <section className="section" style={{ ...block, paddingBottom: 72 }}>
        <div className="container" style={wrap}>
          <div className="sectionHead">
            <h2 className="sectionTitle">What we do for companies</h2>
            <Link href="/work" className="textLink">
              How we work
            </Link>
          </div>
          <Services />
        </div>
      </section>
    </>
  );
}
