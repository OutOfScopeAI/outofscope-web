import Link from "next/link";
import { formatDate } from "@/lib/formatDate";
import type { Post } from "@/lib/posts";

export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <div style={{ borderTop: "1px solid var(--border)" }}>
      {posts.map((p) => (
        <Link key={p.slug} href={`/blog/${p.slug}`} className="editorialRow">
          <div className="editorialMeta">{formatDate(p.date)}</div>
          <div style={{ minWidth: 0 }}>
            <div className="editorialTitle">{p.title}</div>
            {p.description ? <div className="editorialDesc">{p.description}</div> : null}
          </div>
        </Link>
      ))}
    </div>
  );
}
