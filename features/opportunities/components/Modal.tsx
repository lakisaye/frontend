"use client";

import type { ReactNode } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Largeurs utilisées par les écrans d'opportunités (classes écrites en entier pour Tailwind). */
const WIDTHS: Record<string, string> = {
    "max-w-lg": "sm:max-w-lg",
    "max-w-xl": "sm:max-w-xl",
    "max-w-2xl": "sm:max-w-2xl",
    "max-w-3xl": "sm:max-w-3xl",
};

/**
 * Fenêtre modale des opportunités, sur le Dialog de shadcn (Base UI) : focus gardé,
 * Échap et clic sur le fond pour fermer, défilement de la page bloqué. Les listes
 * déroulantes (Select, Combobox) s'affichent au-dessus, ce que le `<dialog>` natif
 * (couche « top layer ») empêchait. `side` : panneau collé à droite (fiche candidat).
 */
export function Modal({ title, subtitle, onClose, children, side = false, width = "max-w-2xl" }: {
    title: ReactNode;
    subtitle?: ReactNode;
    onClose: () => void;
    children: ReactNode;
    side?: boolean;
    width?: string;
}) {
    return (
        <Dialog open onOpenChange={(next) => { if (!next) onClose(); }}>
            <DialogContent
                className={cn(
                    "block gap-0 overflow-y-auto bg-white p-6",
                    WIDTHS[width] ?? "sm:max-w-2xl",
                    side
                        ? "top-0 right-0 left-auto h-full max-h-none max-w-full translate-x-0 translate-y-0 rounded-none data-open:slide-in-from-right-10 data-open:zoom-in-100 data-closed:zoom-out-100"
                        : "max-h-[92vh]",
                )}
            >
                <div className="border-b border-slate-100 pr-8 pb-4">
                    {subtitle && <div className="text-xs font-semibold text-blue-700">{subtitle}</div>}
                    <DialogTitle className="font-display text-lg font-bold text-slate-900">{title}</DialogTitle>
                </div>
                {children}
            </DialogContent>
        </Dialog>
    );
}
