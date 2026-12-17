"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/**
 * Fenêtre modale sur `<dialog>` natif : focus gardé dans la fenêtre, Échap pour fermer,
 * fond assombri. `side` : panneau collé à droite (fiche candidat).
 */
export function Modal({ title, subtitle, onClose, children, side = false, width = "max-w-2xl" }: {
    title: ReactNode;
    subtitle?: ReactNode;
    onClose: () => void;
    children: ReactNode;
    side?: boolean;
    width?: string;
}) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (dialog && !dialog.open) dialog.showModal();
        return () => dialog?.close();
    }, []);

    return (
        <dialog ref={ref} aria-labelledby="modal-title" onCancel={(e) => { e.preventDefault(); onClose(); }}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
            className={side
                ? `fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-full ${width} overflow-y-auto bg-white p-0 shadow-2xl backdrop:bg-slate-900/50`
                : `m-auto max-h-[92vh] w-[calc(100%-2rem)] ${width} overflow-y-auto rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/50`}>
            <div className="p-6">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="min-w-0">
                        {subtitle && <div className="text-xs font-semibold text-blue-700">{subtitle}</div>}
                        <h2 id="modal-title" className="font-display text-lg font-bold text-slate-900">{title}</h2>
                    </div>
                    <button type="button" onClick={onClose} aria-label="Fermer"
                        className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                        <X className="size-4" aria-hidden="true" />
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    );
}
