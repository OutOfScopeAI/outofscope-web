import "./globals.css";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FixedMailCTA from "@/components/FixedMailCTA";
import { Analytics } from "@vercel/analytics/next";

const description =
  "Out of Scope AI Labs helps companies use AI effectively and run language models on infrastructure they control.";

export const metadata: Metadata = {
  metadataBase: new URL("https://outofscope.ai"),
  title: { default: "Out of Scope AI Labs", template: "%s | Out of Scope AI Labs" },
  description,
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
  openGraph: { title: "Out of Scope AI Labs", description, siteName: "Out of Scope AI Labs", type: "website" },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/favicon.ico", apple: "/apple-icon.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
        <FixedMailCTA />
        <Analytics />
      </body>
    </html>
  );
}