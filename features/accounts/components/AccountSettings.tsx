"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, Link2, LogOut, MonitorSmartphone, RotateCcw, ShieldCheck, Smartphone, UserRound } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage } from "@/lib/api/errors";

import { meQuery } from "../queries";
import type { Me } from "../types";
import { AccountInfoForm } from "./AccountInfoForm";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { SavedDevices } from "./SavedDevices";
import { ConnectedAccounts } from "./security/ConnectedAccounts";
import { EmailChange } from "./security/EmailChange";
import { TwoFactorSettings } from "./security/TwoFactorSettings";

/** Cadre d'une page de paramètres : titre, description, retour (petit écran). */
export function SettingsPage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    return (
        <div className="mx-auto max-w-3xl space-y-4 px-4 py-6 sm:px-6">
            <Link href="/settings" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 lg:hidden">
                <ArrowLeft className="size-4" /> Paramètres
            </Link>
            <header className="surface px-5 py-5 sm:px-6">
                <h1 className="font-display text-2xl font-bold text-slate-900">{title}</h1>
                <p className="mt-1 text-sm text-slate-600">{description}</p>
            </header>
            {children}
        </div>
    );
}

export function Section({ id, icon, title, children }: { id: string; icon: ReactNode; title: string; children: ReactNode }) {
    return (
        <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 surface p-5 sm:p-6">
            <h2 id={`${id}-title`} className="-mx-5 mb-5 flex items-center gap-2 border-b border-slate-100 px-5 pb-4 sm:-mx-6 sm:px-6 font-display text-base font-semibold text-slate-900">
                <span className="text-slate-500">{icon}</span> {title}
            </h2>
            {children}
        </section>
    );
}

/** /settings/account : informations, adresse e-mail, session. */
export function AccountInfoSettings() {
    const { logout, refresh } = useSession();
    const queryClient = useQueryClient();
    const query = useQuery(meQuery());
    const me = query.data ?? null;
    const error = query.error ? getErrorMessage(query.error) : null;
    const setMe = (next: Me) => queryClient.setQueryData(meQuery().queryKey, next);
    const [loggingOut, setLoggingOut] = useState(false);

    return (
        <SettingsPage title="Informations personnelles" description="Votre nom, votre identifiant public et votre adresse e-mail.">
            {error ? (
                <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-8 text-center shadow-card">
                    <AlertCircle className="size-6 text-red-600" />
                    <p className="text-sm text-red-700">{error}</p>
                    <button type="button" onClick={() => void query.refetch()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-red-700 shadow-xs hover:bg-red-100">
                        <RotateCcw className="size-4" /> Réessayer
                    </button>
                </div>
            ) : !me ? (
                <div className="space-y-4" aria-busy="true">
                    <div className="h-64 skeleton rounded-xl" />
                    <div className="h-24 skeleton rounded-xl" />
                </div>
            ) : (
                <>
                    <Section icon={<UserRound className="size-4" />} title="Informations du compte" id="informations">
                        <AccountInfoForm me={me} onSaved={setMe} />
                        <div className="mt-4">
                            <EmailChange current={me.email} onChanged={() => Promise.all([query.refetch(), refresh()])} />
                        </div>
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
        </SettingsPage>
    );
}

/** /settings/security : mot de passe et double authentification. */
export function SecuritySettings() {
    return (
        <SettingsPage title="Mot de passe et sécurité" description="Gardez votre compte protégé, même si votre mot de passe fuite.">
            <Section icon={<ShieldCheck className="size-4" />} title="Mot de passe" id="mot-de-passe">
                <ChangePasswordForm />
            </Section>
            <Section icon={<Smartphone className="size-4" />} title="Double authentification" id="double-authentification">
                <TwoFactorSettings />
            </Section>
        </SettingsPage>
    );
}

/** /settings/connections : comptes Google / GitHub liés. */
export function ConnectionsSettings() {
    return (
        <SettingsPage title="Comptes liés" description="Connectez-vous en un clic avec un compte Google ou GitHub que vous avez lié.">
            <Section icon={<Link2 className="size-4" />} title="Google et GitHub" id="connexions">
                <ConnectedAccounts />
            </Section>
        </SettingsPage>
    );
}

/** /settings/devices : appareils enregistrés pour la connexion en un clic. */
export function DevicesSettings() {
    return (
        <SettingsPage title="Appareils enregistrés" description="Les navigateurs où votre compte s'ouvre en un clic depuis la page de connexion.">
            <Section icon={<MonitorSmartphone className="size-4" />} title="Vos appareils" id="appareils">
                <SavedDevices />
            </Section>
        </SettingsPage>
    );
}
