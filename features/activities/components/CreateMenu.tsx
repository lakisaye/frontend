"use client";

import Link from "next/link";
import { Briefcase, ChevronDown, FolderPlus, Landmark, PenSquare, Plus, Rocket, Target, Users, type LucideIcon } from "lucide-react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/** Tout ce qu'on peut créer depuis le tableau de bord. */
export const CREATE_ITEMS: { label: string; href: string; icon: LucideIcon }[] = [
    { label: "Publication", href: "/home#composer", icon: PenSquare },
    { label: "Projet", href: "/activites/projets?nouveau=1", icon: FolderPlus },
    { label: "API", href: "/explore/publish", icon: Rocket },
    { label: "Mission", href: "/opportunites/missions/nouvelle", icon: Target },
    { label: "Offre d’emploi", href: "/opportunites/emplois/nouvelle", icon: Briefcase },
    { label: "Organisation", href: "/organizations/new", icon: Landmark },
    { label: "Collectif", href: "/community", icon: Users },
];

/**
 * Bouton d'action principal (bas de la barre latérale, ou bouton rond sur mobile) :
 * un menu des contenus et espaces à créer.
 */
export function CreateMenu({ compact = false }: { compact?: boolean }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger aria-label="Créer"
                className={compact
                    ? "touch-target inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white outline-none hover:bg-blue-800 focus-visible:ring-2 focus-visible:ring-blue-500/40 data-popup-open:bg-blue-800"
                    : "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white outline-none transition-colors hover:bg-blue-800 focus-visible:ring-2 focus-visible:ring-blue-500/40 focus-visible:ring-offset-1 data-popup-open:bg-blue-800"}>
                <Plus className={compact ? "size-5" : "size-4"} aria-hidden="true" />
                {!compact && <>Créer <ChevronDown className="size-4 opacity-80" aria-hidden="true" /></>}
            </DropdownMenuTrigger>
            <DropdownMenuContent align={compact ? "end" : "center"} side={compact ? "bottom" : "top"} sideOffset={8}
                className="w-64 max-w-[calc(100vw-1rem)] p-1.5">
                {CREATE_ITEMS.map(({ label, href, icon: Icon }) => (
                    <DropdownMenuItem key={href} render={<Link href={href} />} className="gap-3 rounded-lg px-2 py-1.5 text-sm font-medium">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-800">
                            <Icon className="size-4" aria-hidden="true" />
                        </span>
                        {label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
