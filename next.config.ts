import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,

  // Keep links to old addresses working.
  async redirects() {
    return [
      { source: "/blog/vibe-coding-giris", destination: "/blog/what-is-vibe-coding", permanent: true },
      { source: "/origin", destination: "/about", permanent: true },
      // The homepage lists every post.
      { source: "/blog", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
