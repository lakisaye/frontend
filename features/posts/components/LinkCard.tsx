"use client";

import { useState } from "react";
import { ExternalLink, Globe, X } from "lucide-react";

export interface LinkPreview { url: string; title: string; description: string; image: string; site: string }

/** Carte d'aperçu d'un lien externe (sous une publication, ou dans le composer avec `onRemove`). */
export function LinkCard({ link, onRemove, className = "" }: { link: LinkPreview; onRemove?: () => void; className?: string }) {
    const [imageFailed, setImageFailed] = useState(false);
    const host = (() => { try { return new URL(link.url).hostname.replace(/^www\./, ""); } catch { return link.site; } })();
    const showImage = link.image && !imageFailed;

    return (
        <div className={`relative overflow-hidden rounded-xl border border-slate-200 bg-white ${className}`}>
            <a href={link.url} target="_blank" rel="noopener noreferrer nofollow ugc"
                className="group flex flex-col transition-colors hover:bg-slate-50 sm:flex-row">
                {showImage ? (
                    // eslint-disable-next-line @next/next/no-img-element -- image d'un site tiers, dimensions inconnues
                    <img src={link.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)}
                        className="aspect-[1.91/1] w-full shrink-0 border-b border-slate-200 bg-slate-100 object-cover sm:aspect-square sm:w-32 sm:border-r sm:border-b-0" />
                ) : (
                    <span className="hidden w-20 shrink-0 items-center justify-center border-r border-slate-200 bg-slate-50 text-slate-400 sm:flex">
                        <Globe className="size-6" aria-hidden="true" />
                    </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-3.5 py-2.5">
                    <span className="flex items-center gap-1 text-[11px] font-medium tracking-wide text-slate-500 uppercase">
                        {link.site || host} <ExternalLink className="size-3" aria-hidden="true" />
                    </span>
                    <span className="line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-blue-700">{link.title || link.url}</span>
                    {link.description && <span className="line-clamp-2 text-xs text-slate-600">{link.description}</span>}
                </span>
            </a>
            {onRemove && (
                <button type="button" onClick={onRemove} aria-label="Retirer le lien"
                    className="absolute top-1.5 right-1.5 rounded-full bg-slate-900/70 p-1 text-white hover:bg-slate-900">
                    <X className="size-3" />
                </button>
            )}
        </div>
    );
}

/** Carte d'une publication, si elle a un lien. */
export function postLink(post: { link_url?: string; link_title?: string; link_description?: string; link_image?: string; link_site?: string }): LinkPreview | null {
    return post.link_url
        ? { url: post.link_url, title: post.link_title ?? "", description: post.link_description ?? "", image: post.link_image ?? "", site: post.link_site ?? "" }
        : null;
}
