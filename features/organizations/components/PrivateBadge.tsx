import { Lock } from "lucide-react";

/** Pastille « Privée » (organisation visible seulement par ses membres et invités). */
export function PrivateBadge() {
    return (
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-2 py-0.5 text-[11px] font-medium text-slate-600"
            title="Visible uniquement par les membres et les personnes invitées">
            <Lock className="size-3" aria-hidden="true" /> Privée
        </span>
    );
}
