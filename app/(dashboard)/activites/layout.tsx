import type { ReactNode } from "react";

import { ActivityMobileNav } from "@/features/activities/components/ActivityMobileNav";
import { ActivitySidebar } from "@/features/activities/components/ActivitySidebar";

/**
 * Tableau de bord « Mes activités » : barre latérale à gauche (grand écran), puces de
 * navigation collées sous l'en-tête (sous 1024 px), section ouverte à droite.
 */
export default function ActivitiesLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-[calc(100dvh-3.5rem)] bg-slate-50">
            <ActivitySidebar />
            <div className="min-w-0 flex-1">
                <ActivityMobileNav />
                {children}
            </div>
        </div>
    );
}
