"use client";

import { useState } from "react";
import { Link as LinkIcon } from "lucide-react";

import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { previewLink } from "../services/posts-service";
import { LinkCard, type LinkPreview } from "./LinkCard";

/**
 * Ajout d'un lien externe : l'URL saisie est lue par le serveur (titre, description, image),
 * puis affichée en carte retirable. Entrée ou « Aperçu » lance la lecture.
 */
export function LinkField({ value, onChange, autoFocus = false, onCancel }: {
    value: LinkPreview | null;
    onChange: (link: LinkPreview | null) => void;
    autoFocus?: boolean;
    onCancel?: () => void;
}) {
    const [url, setUrl] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (value) return <LinkCard link={value} onRemove={() => { onChange(null); setUrl(""); }} />;

    const load = async () => {
        if (!url.trim() || pending) return;
        setPending(true);
        setError(null);
        try {
            onChange(await previewLink(url.trim()));
        } catch (err) {
            setError(getFieldErrors(err).url ?? getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    return (
        <div className="space-y-1">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 focus-within:border-blue-600">
                <LinkIcon className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                <input type="url" inputMode="url" value={url} autoFocus={autoFocus} aria-label="Lien externe"
                    placeholder="https://… (article, documentation, dépôt)"
                    onChange={(e) => { setUrl(e.target.value); setError(null); }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") { e.preventDefault(); void load(); }
                        if (e.key === "Escape" && onCancel) { e.preventDefault(); onCancel(); }
                    }}
                    className="min-w-0 flex-1 bg-transparent py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none" />
                <button type="button" onClick={() => void load()} disabled={!url.trim() || pending}
                    className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:text-slate-400 disabled:hover:bg-transparent">
                    {pending ? "Lecture…" : "Aperçu"}
                </button>
            </div>
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
        </div>
    );
}
