import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Samostatný server pro Docker (záložní cesta mimo Vercel).
  output: "standalone",
  experimental: {
    // Až 3 fotky z poptávky (v prohlížeči zmenšené na ~1600 px).
    serverActions: { bodySizeLimit: "4mb" },
  },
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
