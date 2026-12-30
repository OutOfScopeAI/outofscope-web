import type { Metadata } from "next";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "About",
  description: "What Out of Scope AI Labs does, where the name comes from and who is behind it.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="wrap prose">
        <h1>About Out of Scope AI Labs</h1>
        <p>
          Out of Scope AI Labs, or OOS Labs, is an independent lab. We try AI models and ideas, measure what
          happens, and explain it for people who are curious about AI but haven&apos;t started yet. We work
          with open models, so you can download the same ones and try them yourself.
        </p>
        <p>We also write about what is new in AI and what it means for you.</p>
        <p>
          The name comes from stepping outside the standard approach. A lot of good AI stories never make
          the usual news, so we look for those too.
        </p>
        <h2>Who is behind it</h2>
        <p>The lab was founded by Dr. Yunus Can Bilge, an AI researcher.</p>
        <h2>Contact</h2>
        <p>
          Found a mistake, or a story worth covering? Write to{" "}
          <a href="mailto:hello@outofscope.ai">hello@outofscope.ai</a>.
        </p>
      </main>
    </>
  );
}
