/** @type {import('next').NextConfig} */
export default {
  // "npm run build" makes a Node.js server. These two make static files in out/ instead, for a site or a folder of one:
  //   NEXT_OUTPUT=export NEXT_BASE_PATH=/todo npm run build
  output: process.env.NEXT_OUTPUT,
  basePath: process.env.NEXT_BASE_PATH,
  turbopack: { root: import.meta.dirname },
  // AGENTS.md is ours. Without these two, "next dev" adds its own text to it.
  agentRules: false,
  experimental: { agentUpgrade: false },
};
