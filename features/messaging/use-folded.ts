import { useState } from "react";

const KEY = "echanges:categories-repliees";

function read(): string[] {
    try {
        const saved: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
        return Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : [];
    } catch {
        return []; // stockage refusé ou illisible : tout est déplié
    }
}

/** Catégories de salons que j'ai repliées, retenues sur cet appareil. */
export function useFolded() {
    const [folded, setFolded] = useState<string[]>(() => (typeof window === "undefined" ? [] : read()));
    const toggle = (id: string) => {
        const next = folded.includes(id) ? folded.filter((other) => other !== id) : [...folded, id];
        setFolded(next);
        try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* valable jusqu'au rechargement */ }
    };
    return { folded, toggle };
}
