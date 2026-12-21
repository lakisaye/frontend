"use client";

import { useState } from "react";
import { ExternalLink, Globe } from "lucide-react";

import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { cn } from "@/lib/utils";

export interface LinkPreview { url: string; title: string; description: string; image: string; site: string }

/** « exemple.com/docs/page » : l'adresse lisible, toujours affichée sous l'aperçu. */
function displayUrl(url: string): { host: string; path: string } {
    try {
        const parsed = new URL(url);
        const path = `${parsed.pathname}${parsed.search}`.replace(/\/$/, "");
        return { host: parsed.hostname.replace(/^www\./, ""), path };
    } catch {
        return { host: url, path: "" };
    }
}

/**
 * Carte d'un lien externe (`Item` de shadcn). Sous une publication, toute la carte ouvre le lien
 * dans un nouvel onglet ; l'adresse et « Ouvrir » restent visibles même sans aperçu (titre, image).
 * `preview` : aperçu du composer, non cliquable.
 * `inline` : la publication a déjà ses propres images ; celle du lien devient une miniature à gauche
 * au lieu d'une grande image au-dessus, pour ne pas leur faire concurrence.
 */
export function LinkCard({ link, preview = false, inline = false, className = "" }: {
    link: LinkPreview;
    preview?: boolean;
    inline?: boolean;
    className?: string;
}) {
    const [imageFailed, setImageFailed] = useState(false);
    const { host, path } = displayUrl(link.url);
    const showImage = !!link.image && !imageFailed;
    const image = (cls: string) => (
        // eslint-disable-next-line @next/next/no-img-element -- image d'un site tiers, dimensions inconnues
        <img src={link.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className={cls} />
    );
    const site = link.site || host;

    const row = (
        <Item size="sm" className="rounded-none border-0 bg-transparent">
            {showImage && inline && (
                <ItemMedia variant="image" className="size-20! self-start rounded-lg border border-slate-200 bg-slate-100 sm:size-28!">
                    {image("size-full object-cover")}
                </ItemMedia>
            )}
            {!showImage && (
                <ItemMedia variant="icon" className="size-10 rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
                    <Globe aria-hidden="true" />
                </ItemMedia>
            )}
            <ItemContent className="min-w-0 gap-0.5">
                <ItemDescription className="truncate text-[11px] font-medium tracking-wide text-slate-500 uppercase">{site}</ItemDescription>
                <ItemTitle className={cn("line-clamp-2 w-full text-sm font-semibold text-slate-900", !preview && "group-hover/link:text-blue-700")}>
                    {link.title || host}
                </ItemTitle>
                {link.description && <ItemDescription className="text-xs text-slate-600">{link.description}</ItemDescription>}
                <span className="mt-0.5 truncate text-xs text-blue-700" title={link.url}>
                    {host}<span className="text-blue-700/70">{path}</span>
                </span>
            </ItemContent>
            {!preview && (
                <ItemActions className="self-center">
                    <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 group-hover/link:border-blue-200 group-hover/link:text-blue-700">
                        Ouvrir <ExternalLink className="size-3" aria-hidden="true" />
                    </span>
                </ItemActions>
            )}
        </Item>
    );

    // L'image (si elle existe) occupe toute la largeur au-dessus de la ligne `Item` (sauf en `inline`).
    const content = (
        <>
            {showImage && !inline && image("block aspect-[1.91/1] max-h-72 w-full border-b border-slate-200 bg-slate-100 object-cover")}
            {row}
        </>
    );

    const classes = cn("group/link block overflow-hidden rounded-xl border border-slate-200 bg-white", className);
    if (preview) {
        return <div aria-label={`Aperçu du lien ${host}`} className={classes}>{content}</div>;
    }
    return (
        <a href={link.url} target="_blank" rel="noopener noreferrer nofollow ugc" aria-label={`${link.title || host} (${host}, nouvel onglet)`}
            className={cn(classes, "transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-3 focus-visible:ring-blue-600/30 focus-visible:outline-none")}>
            {content}
        </a>
    );
}

/** Carte d'une publication, si elle a un lien. */
export function postLink(post: { link_url?: string; link_title?: string; link_description?: string; link_image?: string; link_site?: string }): LinkPreview | null {
    return post.link_url
        ? { url: post.link_url, title: post.link_title ?? "", description: post.link_description ?? "", image: post.link_image ?? "", site: post.link_site ?? "" }
        : null;
}
