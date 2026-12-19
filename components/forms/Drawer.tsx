"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DrawerFooterContext } from "./drawer-footer";
import { cn } from "@/lib/utils";

interface DrawerProps {
    open: boolean;
    title: string;
    description?: string;
    /** Pictogramme de l'en-tête (pastille bleue). */
    icon?: LucideIcon;
    onClose: () => void;
    children: ReactNode;
    size?: "md" | "lg";
    side?: "left" | "right";
}

/**
 * Tiroir d'édition de la plateforme, sur le `Sheet` de shadcn (Base UI) : même API que
 * `Modal`, mais le formulaire glisse depuis le bord de l'écran et garde la page visible.
 * En-tête fixe, contenu défilant, et pied de page fixe où s'affichent les actions (`FormActions`).
 */
export function Drawer({ open, title, description, icon: Icon, onClose, children, size = "md", side = "left" }: DrawerProps) {
    const [footer, setFooter] = useState<HTMLDivElement | null>(null);
    return (
        <Sheet open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
            <SheetContent side={side}
                className={cn("gap-0", size === "lg" && "data-[side=left]:sm:max-w-xl data-[side=right]:sm:max-w-xl")}>
                <SheetHeader className="flex-row items-start gap-3 border-b border-slate-100 py-5 pr-14 pl-6">
                    {Icon && (
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                            <Icon className="size-5" aria-hidden="true" />
                        </span>
                    )}
                    <div className="min-w-0 pt-0.5">
                        <SheetTitle>{title}</SheetTitle>
                        {description && <SheetDescription className="mt-0.5">{description}</SheetDescription>}
                    </div>
                </SheetHeader>
                <DrawerFooterContext.Provider value={footer}>
                    <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">{children}</div>
                </DrawerFooterContext.Provider>
                <SheetFooter ref={setFooter} className="mt-0 flex-row border-t border-slate-100 bg-slate-50/70 px-6 py-4 empty:hidden" />
            </SheetContent>
        </Sheet>
    );
}
