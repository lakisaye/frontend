"use client";

import { Heart } from "lucide-react";
import { useState } from "react";

import { setApiFavorite } from "../services/apis-service";
import { useLoginGuard } from "./shared";

interface Favoritable { slug: string; name: string; is_favorite: boolean; favorites_count: number }

/** Favori, mise à jour optimiste (annulée si le serveur refuse). */
export function FavoriteButton({ api, onChange, wide = false }: {
    api: Favoritable;
    onChange: (next: { is_favorite: boolean; favorites_count: number }) => void;
    wide?: boolean;
}) {
    const [pending, setPending] = useState(false);
    const requireLogin = useLoginGuard();
    const on = api.is_favorite;

    const toggle = async () => {
        if (requireLogin()) return;
        const previous = { is_favorite: api.is_favorite, favorites_count: api.favorites_count };
        onChange({ is_favorite: !on, favorites_count: api.favorites_count + (on ? -1 : 1) });
        setPending(true);
        try {
            onChange(await setApiFavorite(api.slug, !on));
        } catch {
            onChange(previous);
        } finally {
            setPending(false);
        }
    };

    const label = on ? `Retirer ${api.name} des favoris` : `Ajouter ${api.name} aux favoris`;
    return (
        <button type="button" onClick={() => void toggle()} disabled={pending} aria-pressed={on} aria-label={label}
            title={on ? "Dans vos favoris" : "Ajouter aux favoris"}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors disabled:opacity-70 ${wide ? "px-3 py-2" : "size-8"} ${on ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-rose-600"}`}>
            <Heart className={`size-3.5 ${on ? "fill-current" : ""}`} aria-hidden="true" />
            {wide && <span>{on ? "Dans mes favoris" : "Ajouter aux favoris"}</span>}
        </button>
    );
}
