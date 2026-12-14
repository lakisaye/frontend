"use client";

import { Heart } from "lucide-react";

import { useOptimisticToggle } from "@/lib/hooks/use-optimistic-toggle";

import { setApiFavorite } from "../services/apis-service";
import { useLoginGuard } from "./shared";

interface Favoritable { slug: string; name: string; is_favorite: boolean; favorites_count: number }

/** Favori, mise à jour optimiste (annulée si le serveur refuse). */
export function FavoriteButton({ api, onChange, wide = false }: {
    api: Favoritable;
    onChange: (next: { is_favorite: boolean; favorites_count: number }) => void;
    wide?: boolean;
}) {
    const requireLogin = useLoginGuard();
    const on = api.is_favorite;
    const commit = useOptimisticToggle({
        send: (next) => setApiFavorite(api.slug, next),
        onResult: onChange,
        onError: onChange,
    });

    const toggle = () => {
        if (requireLogin()) return;
        const previous = { is_favorite: api.is_favorite, favorites_count: api.favorites_count };
        onChange({ is_favorite: !on, favorites_count: api.favorites_count + (on ? -1 : 1) });
        void commit(!on, previous);
    };

    const label = on ? `Retirer ${api.name} des favoris` : `Ajouter ${api.name} aux favoris`;
    return (
        <button type="button" onClick={toggle} aria-pressed={on} aria-label={label}
            title={on ? "Dans vos favoris" : "Ajouter aux favoris"}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-[color,background-color,border-color,transform] active:scale-90 ${wide ? "px-3 py-2" : "size-8"} ${on ? "border-rose-200 bg-rose-50 text-rose-600" : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-rose-600"}`}>
            <Heart className={`size-3.5 ${on ? "fill-current" : ""}`} aria-hidden="true" />
            {wide && <span>{on ? "Dans mes favoris" : "Ajouter aux favoris"}</span>}
        </button>
    );
}
