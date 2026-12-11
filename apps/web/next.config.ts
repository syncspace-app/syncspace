import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Same-origin /api prevents cross-site cookie problems: the browser talks to
  // the web origin (Vercel in production) and the rewrite proxies to the API.
  async rewrites() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
