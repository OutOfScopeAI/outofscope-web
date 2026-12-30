import Image from "next/image";
import Link from "next/link";
import { getActiveTopics } from "@/lib/posts";
import { TOPICS } from "@/lib/topics";

export default function Header() {
  return (
    <header className="header">
      <div className="wrap">
        <Link href="/" className="brand">
          <Image src="/oos-mark.svg" alt="" width={63} height={44} priority unoptimized />
          <span>Out of Scope AI Labs</span>
        </Link>
        <nav>
          {getActiveTopics().map((key) => (
            <Link key={key} href={`/topics/${key}`}>
              {TOPICS[key].name}
            </Link>
          ))}
          <Link href="/about">About</Link>
        </nav>
      </div>
    </header>
  );
}
