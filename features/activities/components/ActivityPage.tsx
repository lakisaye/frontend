import type { ReactNode } from "react";

import { PageHeaderCard } from "@/components/shared/Card";

import { sectionById } from "../nav";

/**
 * Cadre d'une section du tableau de bord : largeur de lecture, et en-tête en carte
 * (titre et description de la section) sauf si le contenu porte déjà le sien (`header={false}`).
 */
export function ActivityPage({ section, header = true, wide = false, actions, children }: {
    section: string;
    header?: boolean;
    /** Contenu large (tableau kanban) : toute la largeur disponible. */
    wide?: boolean;
    actions?: ReactNode;
    children: ReactNode;
}) {
    const { label, description, icon: Icon } = sectionById(section);
    return (
        <div className={`mx-auto w-full space-y-5 px-4 py-5 sm:px-6 lg:py-6 ${wide ? "max-w-7xl" : "max-w-5xl"}`}>
            {header && (
                <PageHeaderCard
                    eyebrow={<span className="inline-flex items-center gap-1.5"><Icon className="size-3.5" aria-hidden="true" /> Mes activités</span>}
                    title={label} description={description} actions={actions} />
            )}
            {children}
        </div>
    );
}
