import type { Metadata } from "next";

import { SITE_NAME, excerpt } from "./text";

/**
 * Métadonnées de partage (Open Graph, Twitter/X) des pages publiques, construites côté serveur.
 *
 * Les robots des réseaux sociaux (WhatsApp, Facebook, LinkedIn, X, Slack, Discord, Telegram…)
 * n'exécutent pas le JavaScript : la carte de lien vient uniquement de ces balises <head>.
 * Le contenu est lu en anonyme : un contenu privé n'apparaît jamais dans une carte.
 */

/** Adresse publique du site, base des URL absolues exigées par Open Graph. */
export const SITE_URL = (
    process.env.NEXT_PUBLIC_SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
    || "http://localhost:3000"
).replace(/\/+$/, "");

/** Django, joint directement depuis le serveur Next (sans repasser par le domaine public). */
const BACKEND = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

/** Un robot n'attend pas : au-delà, la page part avec les métadonnées génériques. */
const FETCH_TIMEOUT_MS = 3500;

/**
 * Lecture anonyme d'un endpoint de l'API (`/posts/<id>/` …). `null` si absent, privé ou en erreur.
 * L'en-tête `X-Link-Preview` demande au backend de ne compter aucune vue pour cette lecture.
 */
export async function fetchPublic<T>(path: string): Promise<T | null> {
    try {
        const response = await fetch(`${BACKEND}/api/v1${path}`, {
            headers: { Accept: "application/json", "X-Link-Preview": "1" },
            signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });
        return response.ok ? ((await response.json()) as T) : null;
    } catch {
        return null;
    }
}

/**
 * Image servie par notre backend : republiée sous le domaine du site (relais /media de next.config),
 * en https, plutôt que sous l'adresse interne de Django. Les images externes restent telles quelles.
 */
export function publicImage(src: string | null | undefined): string | undefined {
    if (!src) return undefined;
    try {
        const url = new URL(src, SITE_URL);
        if (url.pathname.startsWith("/media/") && process.env.BACKEND_URL) {
            return `${SITE_URL}${url.pathname}${url.search}`;
        }
        return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : undefined;
    } catch {
        return undefined;
    }
}

export type ShareImage = {
    url: string | null | undefined;
    width?: number | null;
    height?: number | null;
    alt?: string | null;
};

export type ShareCard = {
    /** Titre de l'onglet (« … · Lakisaye »). */
    title: string;
    /** Titre de la carte de lien (sans suffixe : le nom du site s'affiche à part). */
    cardTitle?: string;
    description?: string | null;
    /** Chemin canonique de la page (« /posts/<id> »). */
    path: string;
    /**
     * Image réelle du contenu, la plus pertinente d'abord. Aucune image n'est fabriquée :
     * sans image, la carte reste textuelle (titre, description, nom du site).
     */
    images?: ShareImage[];
    /** Une photo de contenu s'affiche en grand ; un avatar ou un logo, en vignette. */
    largeImage?: boolean;
    type?: "website" | "article" | "profile";
    article?: { publishedTime?: string | null; modifiedTime?: string | null; authors?: string[]; tags?: string[] };
    profile?: { username?: string };
};

export function shareMetadata(card: ShareCard): Metadata {
    const url = `${SITE_URL}${card.path}`;
    const description = excerpt(card.description, 200) || undefined;
    const cardTitle = card.cardTitle ?? card.title;
    const images = (card.images ?? [])
        .map((image) => ({ ...image, url: publicImage(image.url) }))
        .filter((image): image is ShareImage & { url: string } => Boolean(image.url))
        .slice(0, 4)
        .map((image) => ({
            url: image.url,
            ...(image.width ? { width: image.width } : {}),
            ...(image.height ? { height: image.height } : {}),
            alt: image.alt || cardTitle,
        }));

    const type = card.type ?? "website";
    const openGraph: NonNullable<Metadata["openGraph"]> = {
        title: cardTitle,
        description,
        url,
        siteName: SITE_NAME,
        locale: "fr_FR",
        ...(images.length ? { images } : {}),
        ...(type === "article"
            ? {
                type: "article",
                publishedTime: card.article?.publishedTime ?? undefined,
                modifiedTime: card.article?.modifiedTime ?? undefined,
                authors: card.article?.authors,
                tags: card.article?.tags,
            }
            : type === "profile"
                ? { type: "profile", username: card.profile?.username }
                : { type: "website" }),
    };

    return {
        title: card.title,
        description,
        alternates: { canonical: url },
        openGraph,
        twitter: {
            card: images.length && card.largeImage ? "summary_large_image" : "summary",
            title: cardTitle,
            description,
            ...(images.length ? { images: images.map((image) => ({ url: image.url, alt: image.alt })) } : {}),
        },
    };
}
