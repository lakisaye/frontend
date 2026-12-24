"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, ListChecks, Trash2 } from "lucide-react";

import { useConfirm } from "@/components/shared/ConfirmDialog";
import { getErrorMessage, isApiError } from "@/lib/api/errors";
import { LOGIN_ROUTE } from "@/lib/auth/redirect";

import { closureQuery } from "../queries";
import { closeAccount } from "../services/accounts-service";
import type { ClosureStatus } from "../types";
import { Section, SettingsPage } from "./AccountSettings";
import { FormMessage } from "./form-ui";
import { useSensitiveAction } from "./security/useSensitiveAction";

/** /settings/delete : ce qui sera effacé, ce qu'il faut régler avant, puis la suppression. */
export function DeleteAccount() {
    const confirm = useConfirm();
    const queryClient = useQueryClient();
    const { run, prompt } = useSensitiveAction();
    const query = useQuery(closureQuery());
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const status = query.data;
    const days = status?.grace_days ?? 30;
    const blocked = (status?.blockers.length ?? 0) > 0;

    async function remove() {
        setError(null);
        const ok = await confirm({
            title: "Supprimer votre compte ?",
            description: `Vous serez déconnecté de tous vos appareils. Vous aurez ${days} jours pour changer d'avis en vous reconnectant.`,
            confirmLabel: "Supprimer mon compte",
            destructive: true,
        });
        if (!ok) return;
        setBusy(true);
        try {
            if (await run(closeAccount)) {
                // Rechargement complet : plus rien du compte ne reste en mémoire.
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                window.location.assign(`${LOGIN_ROUTE}?compte=ferme`);
                return;
            }
        } catch (err) {
            if (isApiError(err) && err.status === 409) {
                queryClient.setQueryData(closureQuery().queryKey, err.data as ClosureStatus);
            } else {
                setError(getErrorMessage(err));
            }
        }
        setBusy(false);
    }

    return (
        <SettingsPage title="Supprimer mon compte" description="Fermez votre compte et effacez vos données.">
            {blocked && (
                <Section icon={<ListChecks className="size-4" />} title="À régler avant" id="a-regler">
                    <p className="text-sm text-slate-600">D&apos;autres membres comptent sur ces éléments. Revenez ici ensuite.</p>
                    <ul className="mt-3 divide-y divide-slate-100">
                        {status?.blockers.map((item) => (
                            <li key={`${item.url}${item.title}`} className="flex items-center gap-3 py-3">
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold break-words text-slate-900">{item.title}</p>
                                    <p className="text-sm text-slate-600">{item.message}</p>
                                </div>
                                {item.url && (
                                    <Link href={item.url} aria-label={`Ouvrir : ${item.title}`}
                                        className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-blue-700 hover:bg-blue-50">
                                        Ouvrir <ChevronRight className="size-4" />
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>
                </Section>
            )}

            <Section icon={<Trash2 className="size-4" />} title="Suppression du compte" id="suppression">
                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-600">
                    <li>Votre profil et vos contenus deviennent invisibles <strong className="text-slate-900">aussitôt</strong>.</li>
                    <li>Pendant <strong className="text-slate-900">{days} jours</strong>, il suffit de vous reconnecter pour tout retrouver.</li>
                    <li>
                        Ensuite, tout est effacé pour de bon : profil, publications, questions avec leurs réponses, projets,
                        API publiées à votre nom, candidatures, messages et fichiers.
                    </li>
                    <li>Ce que vous avez publié au nom d&apos;une organisation lui reste, si elle a d&apos;autres membres.</li>
                </ul>

                {(error || query.error) && (
                    <div className="mt-4"><FormMessage type="error">{error ?? getErrorMessage(query.error)}</FormMessage></div>
                )}
                {prompt}

                <div className="mt-5 flex justify-end">
                    <button type="button" onClick={() => void remove()} disabled={busy || blocked || !status}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                        <Trash2 className="size-4" /> {busy ? "Suppression…" : "Supprimer mon compte"}
                    </button>
                </div>
            </Section>
        </SettingsPage>
    );
}
