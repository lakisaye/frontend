import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Déploiement (Vercel + Render) : le navigateur ne parle qu'au domaine du site, qui relaie
  // vers Django. Les cookies de session restent ainsi « first-party » (Vercel et Render sont
  // deux sites différents). En local, BACKEND_URL est vide : on appelle Django directement.
  // `(.*)` garde la barre finale exigée par Django (`:path*` la perdrait).
  skipTrailingSlashRedirect: true,
  async rewrites() {
    const backend = process.env.BACKEND_URL;
    if (!backend) return [];
    return ["api", "_allauth", "accounts", "csrf", "media"].map((prefix) => ({
      source: `/${prefix}/:path(.*)`,
      destination: `${backend}/${prefix}/:path`,
    }));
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
