"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AlertCircle, LogOut, RotateCcw, Settings, ShieldCheck, UserRound } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { getMe } from "../services/accounts-service";
import type { Me } from "../types";
import { AccountInfoForm } from "./AccountInfoForm";
import { ChangePasswordForm } from "./ChangePasswordForm";

/** Page « Paramètres du compte » : informations, sécurité, session. */
export function AccountSettings() {
    const { logout } = useSession();
    const [me, setMe] = useState<Me | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        getMe(controller.signal)
            .then((data) => {
                setMe(data);
                setError(null);
            })
            .catch((err: unknown) => {
                if (!isAbortError(err)) setError(getErrorMessage(err));
            });
        return () => controller.abort();
    }, [attempt]);

    return (
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
            <header className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                    <Settings className="size-5" />
                </span>
                <div>
                    <h1 className="font-display text-2xl font-bold text-slate-900">Paramètres du compte</h1>
                    <p className="text-sm text-slate-600">Vos informations de connexion et la sécurité de votre compte.</p>
                </div>
            </header>

            {error ? (
                <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
                    <AlertCircle className="size-6 text-red-600" />
                    <p className="text-sm text-red-700">{error}</p>
                    <button type="button" onClick={() => { setError(null); setAttempt((n) => n + 1); }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-red-700 shadow-xs hover:bg-red-100">
                        <RotateCcw className="size-4" /> Réessayer
                    </button>
                </div>
            ) : !me ? (
                <div className="space-y-4" aria-busy="true">
                    <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
                    <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
                </div>
            ) : (
                <>
                    <Section icon={<UserRound className="size-4" />} title="Informations du compte" id="informations">
                        <AccountInfoForm me={me} onSaved={setMe} />
                    </Section>

                    <Section icon={<ShieldCheck className="size-4" />} title="Sécurité" id="securite">
                        <ChangePasswordForm />
                    </Section>

                    <Section icon={<LogOut className="size-4" />} title="Session" id="session">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-slate-600">
                                Membre depuis le {new Date(me.date_joined).toLocaleDateString("fr-FR", { dateStyle: "long" })}.
                            </p>
                            <button
                                type="button"
                                disabled={loggingOut}
                                onClick={async () => {
                                    setLoggingOut(true);
                                    try { await logout(); } finally { setLoggingOut(false); }
                                }}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                            >
                                <LogOut className="size-4" /> {loggingOut ? "Déconnexion…" : "Se déconnecter"}
                            </button>
                        </div>
                    </Section>
                </>
            )}
        </div>
    );
}

function Section({ id, icon, title, children }: { id: string; icon: ReactNode; title: string; children: ReactNode }) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 id={`${id}-title`} className="mb-4 flex items-center gap-2 font-display text-base font-semibold text-slate-900">
                <span className="text-slate-500">{icon}</span> {title}
            </h2>
            {children}
        </section>
    );
}
