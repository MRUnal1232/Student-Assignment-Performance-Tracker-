import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false, // don't generate AGENTS.md
  devIndicators: false, // hide the Next.js badge in development
};

export default nextConfig;
