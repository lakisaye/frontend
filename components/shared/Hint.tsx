"use client";

import type { ReactElement, ReactNode } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * Infobulle de la plateforme (Tooltip shadcn) posée sur un élément existant :
 * bouton à icône seule, avatar, lien… Remplace l'attribut `title` natif
 * (délai, style de la charte, affichage au focus clavier).
 *
 *   <Hint label="Modifier"><button aria-label="Modifier">…</button></Hint>
 */
export function Hint({ label, children, side = "top" }: {
    label: ReactNode;
    /** Un seul élément : il reçoit les attributs du déclencheur. */
    children: ReactElement;
    side?: "top" | "bottom" | "left" | "right";
}) {
    return (
        <Tooltip>
            <TooltipTrigger render={children} />
            <TooltipContent side={side}>{label}</TooltipContent>
        </Tooltip>
    );
}
