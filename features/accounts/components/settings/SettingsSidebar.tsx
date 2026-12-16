"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";

import { SETTINGS_GROUPS, searchSettings } from "../../settings-nav";
import { SettingsSearchInput } from "./SettingsSearchInput";

/** Barre latérale des paramètres : recherche, puis les entrées rangées par groupe. */
export function SettingsSidebar() {
    const pathname = usePathname();
    const [query, setQuery] = useState("");
    const results = query.trim() ? searchSettings(query) : null;

    const link = (item: (typeof SETTINGS_GROUPS)[number]["items"][number]) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
            <li key={item.id}>
                <Link href={item.href} aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-lg px-2 py-2 text-[15px] font-medium transition-colors ${active ? "bg-blue-50 text-blue-700" : "text-slate-900 hover:bg-slate-100"}`}>
                    <Icon className={`size-5 shrink-0 ${active ? "text-blue-700" : "text-slate-700"}`} />
                    {item.label}
                </Link>
            </li>
        );
    };

    return (
        <aside aria-label="Paramètres"
            className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[340px] shrink-0 overflow-y-auto border-r border-slate-200 bg-white px-3 pt-4 pb-8 shadow-[2px_0_12px_rgba(15,23,42,0.04)] lg:block">
            <Link href="/settings" className="block px-2 font-display text-2xl font-bold text-slate-900 hover:text-blue-700">
                Paramètres et confidentialité
            </Link>
            <div className="mt-3 border-b border-slate-200 px-1 pb-3">
                <SettingsSearchInput value={query} onChange={setQuery} id="settings-sidebar-search" />
            </div>

            {results ? (
                <nav aria-label="Résultats" className="mt-3">
                    {results.length ? <ul className="space-y-0.5">{results.map(link)}</ul> : (
                        <p className="flex items-center gap-2 px-2 py-3 text-sm text-slate-500">
                            <Search className="size-4" /> Aucun paramètre ne correspond.
                        </p>
                    )}
                </nav>
            ) : (
                <nav aria-label="Rubriques des paramètres" className="mt-2 space-y-4">
                    {SETTINGS_GROUPS.map((group) => (
                        <section key={group.title} className="border-b border-slate-100 pb-3 last:border-0">
                            <h2 className="px-2 pt-2 font-display text-lg font-bold text-slate-900">{group.title}</h2>
                            <p className="px-2 pb-1.5 text-sm text-slate-500">{group.description}</p>
                            <ul className="space-y-0.5">{group.items.map(link)}</ul>
                        </section>
                    ))}
                </nav>
            )}
        </aside>
    );
}
