import type { ReactNode } from "react";

import { SettingsSidebar } from "@/features/accounts/components/settings/SettingsSidebar";

/** Paramètres : barre latérale fixe à gauche (grand écran), contenu à droite. */
export default function SettingsLayout({ children }: { children: ReactNode }) {
    return (
        <div className="flex min-h-[calc(100dvh-3.5rem)] bg-slate-50">
            <SettingsSidebar />
            <div className="min-w-0 flex-1">{children}</div>
        </div>
    );
}
