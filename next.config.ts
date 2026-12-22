import type { NextConfig } from "next";

import { LEGACY_REDIRECTS } from "./features/activities/redirects";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Déploiement (Vercel + Render) : le navigateur ne parle qu'au domaine du site, qui relaie
  // vers Django. Les cookies de session restent ainsi « first-party » (Vercel et Render sont
  // deux sites différents). En local, BACKEND_URL est vide : on appelle Django directement.
  // `(.*)` garde la barre finale exigée par Django (`:path*` la perdrait).
  skipTrailingSlashRedirect: true,
  // Robots d'aperçu de lien : ils lisent le <head> sans attendre le streaming, les métadonnées de
  // partage doivent donc y être dès la réponse. Liste par défaut de Next, plus les messageries et
  // réseaux qu'elle oublie (Telegram, Pinterest, Mastodon, Teams, Viber, Snapchat, Bluesky…).
  htmlLimitedBots:
    /[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight|TelegramBot|Pinterest|Mastodon|MicrosoftPreview|Teams|Viber|Snap URL Preview|Bluesky|Cardyb|Embedly|Iframely|Line\/|KakaoTalk|Zalo/i,
  // Espaces personnels d'avant le tableau de bord « Mes activités » : aucun lien ne casse.
  async redirects() {
    return LEGACY_REDIRECTS.map(({ source, query, destination }) => ({
      source,
      destination,
      permanent: false,
      ...(query ? { has: [{ type: "query" as const, key: query[0], value: query[1] }] } : {}),
    }));
  },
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
