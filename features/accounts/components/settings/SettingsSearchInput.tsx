"use client";

import { Search, X } from "lucide-react";

/** Champ « Rechercher dans les paramètres » (barre latérale et page d'accueil). */
export function SettingsSearchInput({ id, value, onChange, large = false }: {
    id: string;
    value: string;
    onChange: (value: string) => void;
    large?: boolean;
}) {
    return (
        <div className="relative">
            <label htmlFor={id} className="sr-only">Rechercher dans les paramètres</label>
            <Search className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate-500 ${large ? "left-3.5 size-5" : "left-3 size-4"}`} />
            <input
                id={id}
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Escape") onChange(""); }}
                placeholder="Rechercher dans les paramètres"
                autoComplete="off"
                className={`w-full rounded-full bg-slate-100 pr-9 text-slate-900 outline-none placeholder:text-slate-500 focus:bg-white focus:ring-2 focus:ring-blue-500/30 [&::-webkit-search-cancel-button]:hidden ${large ? "h-11 pl-11 text-[15px]" : "h-10 pl-9 text-sm"}`}
            />
            {value && (
                <button type="button" onClick={() => onChange("")} aria-label="Effacer la recherche"
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-slate-500 hover:bg-slate-200">
                    <X className="size-4" />
                </button>
            )}
        </div>
    );
}
