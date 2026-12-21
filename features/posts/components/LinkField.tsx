"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "use-debounce";
import { Link as LinkIcon, X } from "lucide-react";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

import { postKeys } from "../queries";
import { previewLink } from "../services/posts-service";
import { LinkCard, type LinkPreview } from "./LinkCard";

/** Délai sans frappe avant de demander l'aperçu au serveur. */
const DEBOUNCE_MS = 600;

/** Assez complète pour être un lien : « exemple.com », « https://exemple.com/x »… (le serveur valide). */
export function looksLikeUrl(raw: string): boolean {
    return /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)*\.[a-z]{2,}(\/\S*)?$/i.test(raw);
}

function normalize(raw: string): string {
    return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

/** Carte réduite au domaine : ce que le serveur publie quand la page ne se laisse pas lire. */
function minimalCard(raw: string): LinkPreview {
    const url = normalize(raw);
    let site = "";
    try { site = new URL(url).hostname.replace(/^www\./, ""); } catch { /* adresse en cours de saisie */ }
    return { url, title: "", description: "", image: "", site };
}

/**
 * Lien externe d'une publication : l'aperçu (titre, description, image) se met à jour pendant la
 * saisie, une fois la frappe arrêtée (`use-debounce`). Le lien saisi reste joint même sans aperçu :
 * le serveur publie alors une carte avec le domaine.
 */
export function LinkField({ value, onChange, autoFocus = false, onCancel, inline = false }: {
    value: LinkPreview | null;
    /** La publication a ses propres images : aperçu avec miniature (voir `LinkCard`). */
    inline?: boolean;
    onChange: (link: LinkPreview | null) => void;
    autoFocus?: boolean;
    onCancel?: () => void;
}) {
    const [url, setUrl] = useState(value?.url ?? "");
    const [initial] = useState(value); // lien déjà enregistré (modification d'une publication)
    const trimmed = url.trim();
    const valid = looksLikeUrl(trimmed);
    const [debounced] = useDebounce(trimmed, DEBOUNCE_MS);
    const settled = debounced === trimmed;

    const preview = useQuery({
        queryKey: postKeys.linkPreview(normalize(debounced)),
        queryFn: () => previewLink(debounced),
        enabled: looksLikeUrl(debounced) && normalize(debounced) !== initial?.url,
        retry: false,
        staleTime: 6 * 60 * 60 * 1000, // le serveur garde l'aperçu 6 h
    });

    // Le lien à joindre : l'aperçu lu, celui déjà enregistré (modification), ou la carte réduite.
    const link = useMemo<LinkPreview | null>(() => {
        if (!valid) return null;
        if (normalize(trimmed) === initial?.url) return initial;
        if (settled && preview.data) return preview.data;
        return minimalCard(trimmed);
    }, [valid, trimmed, settled, preview.data, initial]);

    const notify = useRef(onChange);
    useEffect(() => { notify.current = onChange; }, [onChange]);
    useEffect(() => { notify.current(link); }, [link]);

    const loading = valid && (!settled || preview.isFetching) && normalize(trimmed) !== initial?.url;
    const unreadable = valid && settled && preview.isError;
    const incomplete = trimmed !== "" && !valid && settled;

    return (
        <div className="space-y-2">
            <InputGroup className="h-9 bg-white">
                <InputGroupAddon>
                    {loading ? <Spinner className="text-blue-600" /> : <LinkIcon aria-hidden="true" />}
                </InputGroupAddon>
                <InputGroupInput type="text" inputMode="url" autoComplete="url" spellCheck={false} value={url} autoFocus={autoFocus} aria-label="Lien externe"
                    aria-invalid={incomplete || undefined} placeholder="Collez un lien : article, documentation, dépôt…"
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") e.preventDefault(); // l'aperçu se charge seul
                        if (e.key === "Escape" && onCancel) { e.preventDefault(); onCancel(); }
                    }}
                    className="text-xs" />
                {url && (
                    <InputGroupAddon align="inline-end">
                        <InputGroupButton size="icon-xs" aria-label="Retirer le lien" onClick={() => setUrl("")}>
                            <X />
                        </InputGroupButton>
                    </InputGroupAddon>
                )}
            </InputGroup>

            {incomplete && <p role="alert" className="text-xs text-red-600">Adresse incomplète : indiquez un lien du type exemple.com/page.</p>}
            {loading && !preview.data && (
                <div aria-label="Chargement de l'aperçu" className="flex gap-3 rounded-xl border border-slate-200 p-3">
                    <Skeleton className="size-16 shrink-0 rounded-lg" />
                    <div className="flex-1 space-y-2 py-1"><Skeleton className="h-3 w-24" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
                </div>
            )}
            {link && !loading && <LinkCard link={link} preview inline={inline} />}
            {unreadable && <p className="text-xs text-slate-500">Aperçu indisponible pour cette page : le lien sera publié avec son adresse.</p>}
        </div>
    );
}
