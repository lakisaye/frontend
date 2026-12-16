"use client";

import type { ReactNode } from "react";

import { useTwoWaySticky } from "@/lib/hooks/use-two-way-sticky";

/**
 * Bloc collant dans les deux sens (voir `useTwoWaySticky`), utilisable depuis un
 * composant serveur. À placer seul dans une colonne étirée sur toute la hauteur.
 */
export function TwoWaySticky({ top, bottom, className, children }: {
    top?: number;
    bottom?: number;
    className?: string;
    children: ReactNode;
}) {
    const ref = useTwoWaySticky<HTMLDivElement>({ top, bottom });
    return <div ref={ref} className={className}>{children}</div>;
}
