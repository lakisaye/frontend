"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

/** Suppression en deux clics (pas de fenêtre de confirmation supplémentaire). */
export function DeleteButton({ onConfirm, pending }: { onConfirm: () => void; pending: boolean }) {
    const [armed, setArmed] = useState(false);
    return (
        <button type="button" disabled={pending}
            onClick={() => (armed ? onConfirm() : setArmed(true))}
            onBlur={() => setArmed(false)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition ${armed ? "bg-red-600 text-white hover:bg-red-700" : "text-red-600 hover:bg-red-50"}`}>
            <Trash2 className="size-4" /> {armed ? "Confirmer la suppression" : "Supprimer"}
        </button>
    );
}
