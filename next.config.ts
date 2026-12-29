import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev badge sits bottom left by default, on top of the sidebar.
  devIndicators: { position: "bottom-right" },
  poweredByHeader: false,
  // The registry is read by the shadcn CLI and MCP server, from any origin.
  async headers() {
    return [{ source: "/r/:path*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] }];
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
