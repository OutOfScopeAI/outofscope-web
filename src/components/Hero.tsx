import Link from "next/link";
export default function Hero() {
  return (
    <section className="section" style={{ paddingBottom: 24 }}>
      <div className="container" style={{ maxWidth: 900 }}>
        <h1 className="heroTitle">Make AI work in your company.</h1>
        <p style={{ margin: "18px 0 0", fontSize: 19, color: "var(--muted)", maxWidth: "52ch" }}>
          We help teams use AI effectively, and run language models on infrastructure they control.
        </p>
        <div style={{ marginTop: 28, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/work" className="btn btnSolid">
            Work with us
          </Link>
          <Link href="/blog" className="btn btnGhost">
            Read the blog
          </Link>
        </div>
      </div>
    </section>
  );
}
