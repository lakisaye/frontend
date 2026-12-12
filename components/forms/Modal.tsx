"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
    open: boolean;
    title: string;
    description?: string;
    onClose: () => void;
    children: ReactNode;
    size?: "md" | "lg";
}

/**
 * Fenêtre modale basée sur <dialog> natif : focus piégé, Échap pour fermer,
 * arrière-plan inerte — sans dépendance supplémentaire.
 */
export function Modal({ open, title, description, onClose, children, size = "md" }: ModalProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            aria-labelledby="modal-title"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                if (event.target === ref.current) onClose(); // clic sur le fond
            }}
            className={`m-auto w-[calc(100%-2rem)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/40 backdrop:backdrop-blur-[2px] ${size === "lg" ? "max-w-2xl" : "max-w-lg"}`}
        >
            {open && (
                <div className="flex max-h-[85vh] flex-col">
                    <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 id="modal-title" className="font-display text-lg font-semibold">{title}</h2>
                            {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Fermer"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X className="size-4" />
                        </button>
                    </header>
                    <div className="overflow-y-auto px-5 py-4">{children}</div>
                </div>
            )}
        </dialog>
    );
}
