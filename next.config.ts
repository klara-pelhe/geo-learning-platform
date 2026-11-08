import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  devIndicators: false,
  agentRules: false,
  turbopack: {
    rules: {
      "*.md": { type: "text" },
    },
  },
};
export default nextConfig;
