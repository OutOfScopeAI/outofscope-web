import Link from "next/link";
import { formatDate } from "@/lib/formatDate";
import type { Post } from "@/lib/posts";

export default function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="posts">
      {posts.map((p) => (
        <li key={p.slug}>
          <h2>
            <Link href={`/blog/${p.slug}`}>{p.title}</Link>
          </h2>
          <p>{p.description}</p>
          <time dateTime={p.date}>{formatDate(p.date)}</time>
        </li>
      ))}
    </ul>
  );
}
