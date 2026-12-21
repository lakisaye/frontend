"use client";

import { useState, type ComponentType } from "react";
import Link from "next/link";
import { ChevronRight, KeyRound, Link2, MonitorSmartphone, Search, ShieldCheck, Smartphone } from "lucide-react";

import { MOST_USED_SETTINGS, SETTINGS_GROUPS, SETTINGS_ITEMS, searchSettings, type SettingsItem } from "../../settings-nav";
import { SettingsSearchInput } from "./SettingsSearchInput";

type Icon = ComponentType<{ className?: string }>;

/** Petites illustrations des raccourcis (couleurs Lakisaye). */
const ART: Record<string, { tone: string; main: Icon; badge: Icon; badgeTone: string }> = {
    security: { tone: "bg-blue-100 text-blue-700", main: ShieldCheck, badge: KeyRound, badgeTone: "bg-amber-400 text-white" },
    connections: { tone: "bg-emerald-100 text-emerald-700", main: Link2, badge: ShieldCheck, badgeTone: "bg-blue-700 text-white" },
    devices: { tone: "bg-amber-100 text-amber-700", main: MonitorSmartphone, badge: Smartphone, badgeTone: "bg-emerald-600 text-white" },
};

function Illustration({ id }: { id: string }) {
    const art = ART[id];
    if (!art) return null;
    const { main: Main, badge: Badge } = art;
    return (
        <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
            <span className={`flex size-24 items-center justify-center rounded-full ${art.tone}`}>
                <Main className="size-11" />
            </span>
            <span className={`absolute right-1 bottom-2 flex size-9 items-center justify-center rounded-full ring-4 ring-slate-50 ${art.badgeTone}`}>
                <Badge className="size-4.5" />
            </span>
        </div>
    );
}

function Row({ item }: { item: SettingsItem }) {
    const Icon = item.icon;
    return (
        <li>
            <Link href={item.href} className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-slate-50">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-800">
                    <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold text-slate-900">{item.label}</span>
                    <span className="block text-sm text-slate-500">{item.description}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-slate-400" />
            </Link>
        </li>
    );
}

/** /settings : trouver un paramètre, raccourcis les plus consultés, tout le reste. */
export function SettingsHome() {
    const [query, setQuery] = useState("");
    const results = query.trim() ? searchSettings(query) : null;
    const mostUsed = MOST_USED_SETTINGS.map((id) => SETTINGS_ITEMS.find((item) => item.id === id)!).filter(Boolean);

    return (
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6">
            <section className="surface px-5 py-6 sm:px-14">
                <h1 className="font-display text-xl font-bold text-slate-900">Trouvez le paramètre dont vous avez besoin</h1>
                <div className="mt-4">
                    <SettingsSearchInput id="settings-search" value={query} onChange={setQuery} large />
                </div>
            </section>

            {results ? (
                <section className="surface px-3 py-5 sm:px-11" aria-live="polite">
                    <h2 className="px-3 font-display text-lg font-bold text-slate-900">
                        {results.length ? `${results.length} résultat${results.length > 1 ? "s" : ""}` : "Aucun résultat"}
                    </h2>
                    {results.length ? <ul className="mt-2">{results.map((item) => <Row key={item.id} item={item} />)}</ul> : (
                        <p className="flex items-center gap-2 px-3 pt-2 text-sm text-slate-500">
                            <Search className="size-4" /> Essayez « mot de passe », « e-mail », « Google » ou « appareil ».
                        </p>
                    )}
                </section>
            ) : (
                <>
                    <section className="surface px-5 py-6 sm:px-14">
                        <h2 className="font-display text-lg font-bold text-slate-900">Paramètres les plus consultés</h2>
                        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                            {mostUsed.map((item) => (
                                <li key={item.id}>
                                    <Link href={item.href}
                                        className="flex h-full flex-col rounded-xl bg-slate-50 p-4 pt-8 ring-1 ring-slate-100 transition hover:bg-slate-100 hover:ring-slate-200">
                                        <Illustration id={item.id} />
                                        <span className="mt-6 text-base font-semibold text-slate-900">{item.label}</span>
                                        <span className="mt-1 text-sm text-slate-600">{item.description}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="surface px-3 py-6 sm:px-11">
                        <h2 className="px-3 font-display text-lg font-bold text-slate-900">Vous cherchez autre chose ?</h2>
                        <div className="mt-2 space-y-4">
                            {SETTINGS_GROUPS.map((group) => (
                                <div key={group.title}>
                                    <h3 className="px-3 pt-2 text-sm font-semibold text-slate-500">{group.title}</h3>
                                    <ul>{group.items.map((item) => <Row key={item.id} item={item} />)}</ul>
                                </div>
                            ))}
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}
