"use client";

import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";

import { useConfirm } from "@/components/shared/ConfirmDialog";
import { toast } from "@/components/ui/toast";
import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { setRestriction } from "../services/moderation-service";
import type { ReportTarget } from "../types";

// Chargée au premier signalement seulement.
const ReportDialog = dynamic(() => import("./ReportDialog").then((m) => m.ReportDialog), { ssr: false });

type Person = { username: string; display_name: string };

interface Safety {
    /** Ouvre la fenêtre de signalement (ou la connexion pour un visiteur). */
    report: (target: ReportTarget) => void;
    /** Bloque après confirmation ; renvoie vrai si c'est fait. */
    block: (person: Person) => Promise<boolean>;
    /** Masque (ou réaffiche) les publications d'un membre dans mon fil. */
    mute: (person: Person, on?: boolean) => Promise<boolean>;
}

const SafetyContext = createContext<Safety | null>(null);

export function useSafety(): Safety {
    const safety = useContext(SafetyContext);
    if (!safety) throw new Error("useSafety doit être utilisé sous <SafetyProvider>.");
    return safety;
}

/** Signaler, bloquer, masquer : une seule fenêtre montée pour tout l'espace membre. */
export function SafetyProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const { status } = useSession();
    const confirm = useConfirm();
    const queryClient = useQueryClient();
    const [target, setTarget] = useState<ReportTarget | null>(null);

    const guest = useCallback(() => {
        if (status === "authenticated") return false;
        router.push(`${LOGIN_ROUTE}?next=${encodeURIComponent(pathname)}`);
        return true;
    }, [status, router, pathname]);

    const run = useCallback(async (action: () => Promise<unknown>, title: string) => {
        try {
            await action();
        } catch (err) {
            toast.add({ title: "Action impossible", description: getErrorMessage(err), type: "error" });
            return false;
        }
        toast.add({ title, type: "success" });
        // Le membre disparaît (ou réapparaît) partout : toutes les listes affichées se rechargent.
        await queryClient.invalidateQueries();
        return true;
    }, [queryClient]);

    const safety = useMemo<Safety>(() => ({
        report: (next) => { if (!guest()) setTarget(next); },
        block: async (person) => {
            if (guest()) return false;
            const ok = await confirm({
                title: `Bloquer ${person.display_name} ?`,
                description: "Vous ne verrez plus vos profils, publications et commentaires respectifs, et vous ne vous suivrez plus. "
                    + "Cette personne ne sera pas prévenue. Vous pourrez la débloquer dans les paramètres.",
                confirmLabel: "Bloquer",
                destructive: true,
            });
            return ok && run(() => setRestriction("block", person.username, true), `Vous avez bloqué ${person.display_name}`);
        },
        mute: async (person, on = true) => !guest() && run(
            () => setRestriction("mute", person.username, on),
            on ? `Les publications de ${person.display_name} sont masquées` : `Les publications de ${person.display_name} sont de nouveau visibles`,
        ),
    }), [guest, confirm, run]);

    return (
        <SafetyContext.Provider value={safety}>
            {children}
            {target && <ReportDialog key={`${target.type}:${target.id}`} target={target} onClose={() => setTarget(null)} />}
        </SafetyContext.Provider>
    );
}
