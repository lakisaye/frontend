"use client";

import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";

import { listTechnologies } from "@/features/technologies/services/technologies-service";
import type { Technology } from "@/features/technologies/types";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { listMembers } from "../services/social-service";
import type { Member } from "../types";
import { MemberCard } from "./MemberCard";

/** Annuaire des développeurs (/members) : nom, compétence, lieu, disponibilité. */
export function MembersDirectory() {
    const [search, setSearch] = useState("");
    const [location, setLocation] = useState("");
    const [query, setQuery] = useState({ search: "", location: "" });
    const [skillInput, setSkillInput] = useState("");
    const [skill, setSkill] = useState("");
    const [skillOptions, setSkillOptions] = useState<Technology[]>([]);
    const [available, setAvailable] = useState(false);
    const [page, setPage] = useState(1);
    const [items, setItems] = useState<Member[]>([]);
    const [count, setCount] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [loadedKey, setLoadedKey] = useState("");
    const key = JSON.stringify([query, skill, available, page]);

    useEffect(() => {
        const timer = setTimeout(() => { setQuery({ search: search.trim(), location: location.trim() }); setPage(1); }, 300);
        return () => clearTimeout(timer);
    }, [search, location]);

    // Suggestions du catalogue pour le filtre de compétence.
    useEffect(() => {
        const term = skillInput.trim();
        if (term.length < 1) return;
        const controller = new AbortController();
        const timer = setTimeout(() => {
            listTechnologies({ search: term, pageSize: 8 }, controller.signal)
                .then((data) => setSkillOptions(data.results))
                .catch(() => undefined);
        }, 200);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [skillInput]);

    const chooseSkill = (value: string) => {
        setSkillInput(value);
        const match = skillOptions.find((t) => t.name.toLowerCase() === value.trim().toLowerCase());
        const next = value.trim() ? (match?.slug ?? skill) : "";
        if (next !== skill) { setSkill(next); setPage(1); }
    };

    useEffect(() => {
        const controller = new AbortController();
        const requestKey = JSON.stringify([query, skill, available, page]);
        listMembers({ ...query, skill, available, page }, controller.signal)
            .then((data) => {
                setItems((previous) => (page === 1 ? data.results : [...previous, ...data.results]));
                setCount(data.count);
                setError(null);
                setLoadedKey(requestKey);
            })
            .catch((err: unknown) => {
                if (isAbortError(err)) return;
                setError(getErrorMessage(err));
                setLoadedKey(requestKey);
            });
        return () => controller.abort();
    }, [query, skill, available, page]);

    const loading = loadedKey !== key;
    const filtered = Boolean(query.search || query.location || skill || available);
    const reset = () => { setSearch(""); setLocation(""); setSkillInput(""); setSkill(""); setAvailable(false); setPage(1); };
    const field = "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <header className="border-b border-slate-200 pb-6">
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">Développeurs</h1>
                <p className="mt-1 text-sm text-slate-600">
                    Trouvez des développeurs par compétence ou par ville, et suivez leurs publications.
                </p>
            </header>

            <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
                <label className="relative md:col-span-5">
                    <span className="sr-only">Rechercher un développeur</span>
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                        placeholder="Nom, identifiant ou titre…" className={`${field} pl-9`} />
                </label>
                <label className="md:col-span-3">
                    <span className="sr-only">Compétence</span>
                    <input type="search" list="skill-options" value={skillInput} onChange={(e) => chooseSkill(e.target.value)}
                        placeholder="Compétence (ex. Django)" className={field} />
                    <datalist id="skill-options">
                        {skillOptions.map((t) => <option key={t.slug} value={t.name} />)}
                    </datalist>
                </label>
                <label className="md:col-span-2">
                    <span className="sr-only">Localisation</span>
                    <input type="search" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ville, pays…" className={field} />
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 md:col-span-2">
                    <input type="checkbox" checked={available} onChange={(e) => { setAvailable(e.target.checked); setPage(1); }}
                        className="size-4 rounded border-slate-300 accent-blue-700" />
                    Disponibles
                </label>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 text-xs text-slate-500">
                <p className="tabular-nums" aria-live="polite">
                    {!loading || page > 1 ? `${count} développeur${count > 1 ? "s" : ""}${filtered ? (count > 1 ? " trouvés" : " trouvé") : ""}` : " "}
                </p>
                {filtered && <button type="button" onClick={reset} className="font-medium text-blue-700 hover:underline">Réinitialiser</button>}
            </div>

            {error && <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {loading && page === 1 ? (
                <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
                    {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-xl bg-slate-100" />)}
                </div>
            ) : items.length === 0 && !error ? (
                <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
                    <Users className="mx-auto size-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-3 text-sm font-medium text-slate-700">Aucun développeur ne correspond à ces critères.</p>
                </div>
            ) : (
                <>
                    <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {items.map((member) => <MemberCard key={member.id} member={member} />)}
                    </div>
                    {items.length < count && (
                        <div className="mt-6 text-center">
                            <button type="button" disabled={loading} onClick={() => setPage((p) => p + 1)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                {loading ? "Chargement…" : "Afficher plus"}
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
