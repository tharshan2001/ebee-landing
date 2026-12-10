import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function config(phase: string): NextConfig {
  // Locally the agent form's /api calls are forwarded to the Ebee backend.
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    return {
      // The round Next.js badge shown over the page while developing.
      devIndicators: false,
      async rewrites() {
        return [{ source: "/api/:path*", destination: `${process.env.BACKEND_URL ?? "http://localhost:8085"}/api/:path*` }];
      },
    };
  }
  // The build is plain files in out/. The web server that serves them must send /api to the backend.
  return { output: "export", images: { unoptimized: true } };
}
