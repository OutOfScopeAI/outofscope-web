import type { Metadata } from "next";
import Image from "next/image";
import Header from "@/components/Header";
import PostList from "@/components/PostList";
import { getPosts } from "@/lib/posts";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <Header />
      <div className="masthead">
        <div className="wrap">
          <h1>
            AI, tried
            <br />
            and explained.
          </h1>
          <Image src="/oos-logo.svg" alt="Out of Scope AI Labs logo" width={370} height={365} priority unoptimized />
        </div>
      </div>
      <main className="wrap">
        <PostList posts={getPosts()} />
      </main>
    </>
  );
}
