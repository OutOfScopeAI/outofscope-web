import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,

  // The posts are now in English; keep links to the old Turkish address working.
  async redirects() {
    return [
      { source: "/blog/vibe-coding-giris", destination: "/blog/what-is-vibe-coding", permanent: true },
    ];
  },
};

export default nextConfig;
