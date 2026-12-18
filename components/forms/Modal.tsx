"use client";

import type { ReactNode } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface ModalProps {
    open: boolean;
    title: string;
    description?: string;
    onClose: () => void;
    children: ReactNode;
    size?: "md" | "lg";
}

/**
 * Fenêtre modale de la plateforme, sur le `dialog` de shadcn (Base UI) :
 * focus piégé et restitué, Échap et clic sur le fond pour fermer, défilement
 * de la page bloqué, animation d'ouverture. En-tête fixe, contenu défilant.
 */
export function Modal({ open, title, description, onClose, children, size = "md" }: ModalProps) {
    return (
        <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
            <DialogContent
                className={cn(
                    "flex max-h-[85vh] flex-col gap-0 p-0 text-slate-900",
                    size === "lg" ? "sm:max-w-2xl" : "sm:max-w-lg",
                )}
            >
                <header className="border-b border-slate-100 py-4 pr-12 pl-5">
                    <DialogTitle>{title}</DialogTitle>
                    {description && <DialogDescription className="mt-0.5 text-slate-500">{description}</DialogDescription>}
                </header>
                <div className="overflow-y-auto px-5 py-4">{children}</div>
            </DialogContent>
        </Dialog>
    );
}
