import Link from "next/link";
import Image from "next/image";

const navItems = [
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/origin" },
  { label: "Work with us", href: "/work" },
];

export default function Navbar() {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "rgba(255,255,255,0.78)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div
        className="container"
        style={{
          height: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Image src="/logo.png" alt="OOS logo" width={38} height={38} priority />
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
            <span style={{ fontWeight: 850, letterSpacing: "-0.02em" }}>OOS</span>
            <span className="navTagline">
              Intelligence beyond boundaries
            </span>
          </div>
        </Link>

        <nav style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {navItems.map((i) => (
            <Link
            key={i.href}
            href={i.href}
            style={{
              fontSize: 14,
              color: "var(--muted)",
              textDecoration: "none",
            }}
          >
            {i.label}
          </Link>
          ))}

        </nav>
      </div>
    </header>
  );
}