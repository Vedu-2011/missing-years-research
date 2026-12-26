import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fix the data mode at build time. Search, work packets and most work pages run on request; without this they fall
  // back to sample data (and answer 404) on any server that was not also given IA_DATA.
  env: { IA_DATA: process.env.IA_DATA === "live" ? "live" : "sample" },
  staticPageGenerationTimeout: 300, // live-data pages are heavy and the build machine is shared with other lanes
  cacheComponents: true,
  partialPrefetching: true,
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
