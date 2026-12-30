import Link from "next/link";
import { getPosts } from "@/lib/posts";
import { TOPICS, TOPIC_KEYS } from "@/lib/topics";

export default function TopicList() {
  const posts = getPosts();

  return (
    <div style={{ borderTop: "1px solid var(--border)" }}>
      {TOPIC_KEYS.map((key) => {
        const count = posts.filter((p) => p.topic === key).length;
        return (
          <Link key={key} href={`/topics/${key}`} className="editorialRow">
            <div className="editorialMeta">
              {count === 0 ? "Coming soon" : count === 1 ? "1 post" : `${count} posts`}
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="editorialTitle">{TOPICS[key].name}</div>
              <div className="editorialDesc">{TOPICS[key].short}</div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
