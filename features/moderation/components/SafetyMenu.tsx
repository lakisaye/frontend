"use client";

import { Ban, EyeOff, Eye, Flag, MoreHorizontal } from "lucide-react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { TARGET_NAMES } from "../constants";
import type { ReportTarget } from "../types";
import { useSafety } from "./SafetyProvider";

/** Entrées « Signaler / Masquer / Bloquer » à placer dans le menu « … » d'un contenu. */
export function SafetyItems({ target, muted = false, onBlocked }: { target: ReportTarget; muted?: boolean; onBlocked?: () => void }) {
    const { report, block, mute } = useSafety();
    const person = target.author;
    return (
        <>
            {person && (
                <DropdownMenuItem onClick={() => void mute(person, !muted)}>
                    {muted ? <Eye /> : <EyeOff />} {muted ? "Réafficher ses publications" : `Masquer ${person.display_name}`}
                </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => report(target)}>
                <Flag /> Signaler {TARGET_NAMES[target.type]}
            </DropdownMenuItem>
            {person && (
                <DropdownMenuItem variant="destructive" onClick={() => void block(person).then((done) => { if (done) onBlocked?.(); })}>
                    <Ban /> Bloquer {person.display_name}
                </DropdownMenuItem>
            )}
        </>
    );
}

/** Bouton « … » autonome, pour les contenus qui n'ont pas encore de menu. */
export function SafetyMenu({ className, ...items }: React.ComponentProps<typeof SafetyItems> & { className?: string }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger aria-label={`Options pour ${TARGET_NAMES[items.target.type]}`}
                className={cn(
                    "touch-target shrink-0 rounded-md p-1 text-slate-400 outline-none hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-blue-500/40 data-popup-open:bg-slate-100 data-popup-open:text-slate-700",
                    className,
                )}>
                <MoreHorizontal className="size-4" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end"><SafetyItems {...items} /></DropdownMenuContent>
        </DropdownMenu>
    );
}
