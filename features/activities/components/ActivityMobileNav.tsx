"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { usePendingCounts } from "../hooks";
import { ACTIVITY_HOME, ACTIVITY_SECTIONS, sectionFor } from "../nav";
import { PendingBadge } from "./ActivitySidebar";
import { CreateMenu } from "./CreateMenu";

/**
 * Navigation du tableau de bord sous 1024 px : une rangée de puces défilante, collée sous
 * l'en-tête, qui ramène la section ouverte à l'écran ; bouton « Créer » à droite.
 */
export function ActivityMobileNav() {
    const current = sectionFor(usePathname());
    const pending = usePendingCounts();
    const activeRef = useRef<HTMLAnchorElement>(null);

    useEffect(() => {
        activeRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
    }, [current.id]);

    return (
        <div className="sticky top-14 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs lg:hidden">
            <div className="flex items-center gap-2 px-3 py-2 sm:px-4">
                <nav aria-label="Sections de Mes activités" className="no-scrollbar min-w-0 flex-1 overflow-x-auto">
                    <ul className="flex w-max items-center gap-1.5">
                        {[ACTIVITY_HOME, ...ACTIVITY_SECTIONS].map((section) => {
                            const active = section.id === current.id;
                            const Icon = section.icon;
                            return (
                                <li key={section.id}>
                                    <Link href={section.href} ref={active ? activeRef : undefined} aria-current={active ? "page" : undefined}
                                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${active ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
                                        <Icon className="size-3.5" aria-hidden="true" />
                                        {section.label}
                                        {section.pending && <PendingBadge count={pending[section.pending]} />}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
                <CreateMenu compact />
            </div>
        </div>
    );
}
