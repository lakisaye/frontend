"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

import { usePendingCounts } from "../hooks";
import { ACTIVITY_GROUPS, ACTIVITY_HOME, sectionFor, type ActivityGroup, type ActivitySection, type PendingKey } from "../nav";
import { CreateMenu } from "./CreateMenu";

/** Pastille orange : nombre d'éléments qui attendent une réponse. */
export function PendingBadge({ count, className = "" }: { count: number; className?: string }) {
    if (count <= 0) return null;
    return (
        <span className={`inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-orange-500 px-1.5 text-[11px] leading-5 font-bold text-white tabular-nums ${className}`}
            aria-label={`${count} en attente`}>
            {count > 99 ? "99+" : count}
        </span>
    );
}

/** Icône ronde de la barre latérale : bleue quand l'entrée est active. */
function IconChip({ icon: Icon, active }: { icon: ActivitySection["icon"]; active: boolean }) {
    return (
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors ${active ? "bg-blue-700 text-white" : "bg-slate-200 text-slate-900"}`}>
            <Icon className="size-[18px]" aria-hidden="true" />
        </span>
    );
}

const rowClass = (active: boolean) =>
    `flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-[15px] font-semibold transition-colors ${active ? "bg-slate-100 text-slate-900" : "text-slate-900 hover:bg-slate-100"}`;

function Group({ group, current, pending }: { group: ActivityGroup; current: ActivitySection; pending: Record<PendingKey, number> }) {
    const containsCurrent = group.sections.some((s) => s.id === current.id);
    const [open, setOpen] = useState(containsCurrent);
    const expanded = open || containsCurrent;
    const groupPending = group.sections.reduce((sum, s) => sum + (s.pending ? pending[s.pending] : 0), 0);

    // Une seule section : lien direct, sans chevron.
    if (group.sections.length === 1) {
        const section = group.sections[0];
        const active = section.id === current.id;
        return (
            <li>
                <Link href={section.href} aria-current={active ? "page" : undefined} className={rowClass(active)}>
                    <IconChip icon={group.icon} active={active} />
                    <span className="min-w-0 flex-1 truncate">{group.label}</span>
                    {section.pending && <PendingBadge count={pending[section.pending]} />}
                </Link>
            </li>
        );
    }

    const listId = `activities-group-${group.id}`;
    return (
        <li>
            <button type="button" aria-expanded={expanded} aria-controls={listId}
                onClick={() => setOpen(!expanded)} className={rowClass(false)}>
                <IconChip icon={group.icon} active={containsCurrent} />
                <span className="min-w-0 flex-1 truncate">{group.label}</span>
                {!expanded && <PendingBadge count={groupPending} />}
                <ChevronDown className={`size-5 shrink-0 text-slate-500 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            {expanded && (
                <ul id={listId} className="mt-0.5 mb-1 space-y-0.5 pl-[3.25rem]">
                    {group.sections.map((section) => {
                        const active = section.id === current.id;
                        return (
                            <li key={section.id}>
                                <Link href={section.href} aria-current={active ? "page" : undefined}
                                    className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${active ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"}`}>
                                    <span className="min-w-0 flex-1 truncate">{section.label}</span>
                                    {section.pending && <PendingBadge count={pending[section.pending]} />}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </li>
    );
}

/**
 * Barre latérale du tableau de bord (grand écran) : titre, Accueil, une entrée par domaine
 * (dépliable quand il a plusieurs sections) et le bouton « Créer » en bas.
 */
export function ActivitySidebar() {
    const current = sectionFor(usePathname());
    const pending = usePendingCounts();
    const homeActive = current.id === ACTIVITY_HOME.id;

    return (
        <aside aria-label="Mes activités"
            className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[340px] shrink-0 flex-col border-r border-slate-200 bg-white shadow-[2px_0_12px_rgba(15,23,42,0.04)] lg:flex">
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-4 pb-4">
                <Link href={ACTIVITY_HOME.href} className="block px-2 font-display text-2xl font-bold text-slate-900 hover:text-blue-700">
                    Mes activités
                </Link>
                <nav aria-label="Sections de Mes activités" className="mt-3">
                    <ul className="space-y-0.5">
                        <li>
                            <Link href={ACTIVITY_HOME.href} aria-current={homeActive ? "page" : undefined} className={rowClass(homeActive)}>
                                <IconChip icon={ACTIVITY_HOME.icon} active={homeActive} />
                                <span className="flex-1">{ACTIVITY_HOME.label}</span>
                            </Link>
                        </li>
                        {ACTIVITY_GROUPS.map((group) => <Group key={group.id} group={group} current={current} pending={pending} />)}
                    </ul>
                </nav>
            </div>
            <div className="border-t border-slate-200 p-3">
                <CreateMenu />
            </div>
        </aside>
    );
}
