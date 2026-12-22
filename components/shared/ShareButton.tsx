"use client";

import { Check, Share2 } from "lucide-react";

import { useShare, type ShareData } from "@/lib/hooks/use-share";
import { cn } from "@/lib/utils";

/**
 * Bouton « Partager » : feuille de partage native du système, ou copie du lien (« Lien copié »).
 * Même apparence que les boutons secondaires des en-têtes de page ; `className` l'ajuste au contexte.
 */
export function ShareButton({ className, label = "Partager", ...data }: ShareData & { className?: string; label?: string }) {
    const { share, copied } = useShare();
    return (
        <button type="button" onClick={() => void share(data)}
            className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50",
                className,
            )}>
            {copied ? <Check className="size-3.5 text-emerald-600" aria-hidden="true" /> : <Share2 className="size-3.5" aria-hidden="true" />}
            <span aria-live="polite">{copied ? "Lien copié" : label}</span>
        </button>
    );
}
