import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Image autonome (server.js + dependances minimales) pour le Dockerfile.
  output: "standalone",
  // Evite que Turbopack remonte a un package-lock.json hors du projet.
  turbopack: { root: import.meta.dirname },
}

export default nextConfig
