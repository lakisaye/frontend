"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Globe, HelpCircle, Lock, Plus, Search } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { Modal } from "@/components/forms/Modal";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { QA_TABS, questionHref, QUESTION_KINDS } from "../constants";
import { listQuestions } from "../services/qa-service";
import type { QaTab, QuestionKind, QuestionSummary } from "../types";
import { QuestionComposer } from "./QuestionComposer";
import { QuestionCard } from "./QuestionCard";

export interface QaCollectiveScope {
    slug: string;
    name: string;
    isPrivate: boolean;
    canParticipate: boolean;
    joinAction?: React.ReactNode;
}

/**
 * Fil des Q&R (maquette) : bandeau d'espace, recherche, onglets, cartes de questions.
 * Sert pour les Q&R publiques (sans `collective`) et pour celles d'un collectif.
 */
export function QaBoard({ collective, kind = "", onKind, technology = "", onTechnology, onCreated }: {
    collective?: QaCollectiveScope;
    kind?: QuestionKind | "";
    onKind?: (kind: QuestionKind | "") => void;
    technology?: string;
    onTechnology?: (slug: string) => void;
    onCreated?: () => void;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const { status } = useSession();
    const authed = status === "authenticated";
    const canAsk = collective ? collective.canParticipate : true;
    const [tab, setTab] = useState<QaTab>("all");
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [items, setItems] = useState<QuestionSummary[]>([]);
    const [count, setCount] = useState(0);
    const [loadedKey, setLoadedKey] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [composing, setComposing] = useState(false);
    const slug = collective?.slug;
    // Filtres pilotés par le parent (type, technologie) : on revient à la première page.
    const filterKey = `${kind}|${technology}`;
    const [seenFilter, setSeenFilter] = useState(filterKey);
    if (seenFilter !== filterKey) {
        setSeenFilter(filterKey);
        setPage(1);
    }
    const key = JSON.stringify([slug, tab, kind, technology, query, page]);

    useEffect(() => {
        const timer = setTimeout(() => { setQuery(search.trim()); setPage(1); }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        const controller = new AbortController();
        const requestKey = JSON.stringify([slug, tab, kind, technology, query, page]);
        listQuestions({ collective: slug, tab, kind, technology, search: query, page }, controller.signal)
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
    }, [slug, tab, kind, technology, query, page]);

    const loading = loadedKey !== key;
    const ask = () => (authed ? setComposing(true) : router.push(`/login?next=${encodeURIComponent(pathname)}`));
    const changeTab = (next: QaTab) => { setTab(next); setPage(1); };
    const reset = () => { setTab("all"); setSearch(""); setQuery(""); setPage(1); onKind?.(""); onTechnology?.(""); };
    const replace = (question: QuestionSummary) => setItems((list) => list.map((q) => (q.id === question.id ? question : q)));
    const ScopeIcon = collective ? (collective.isPrivate ? Lock : HelpCircle) : Globe;

    return (
        <div className="space-y-4">
            {/* Bandeau : Q&R du collectif ou Q&R publiques (maquette) */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                    <ScopeIcon className={`size-4 shrink-0 ${collective?.isPrivate ? "text-amber-600" : "text-blue-700"}`} aria-hidden="true" />
                    <div className="min-w-0">
                        <p className="font-semibold text-slate-900">
                            {collective ? `Questions & Réponses du collectif · ${collective.name}` : "Questions & Réponses publiques · Sangisa"}
                        </p>
                        <p className="text-slate-500">
                            {collective
                                ? "Espace Q&R rattaché uniquement à ce collectif — distinct des Q&R publiques."
                                : "Questions ouvertes à toute la communauté : votes, réponse acceptée et collaborateurs."}
                        </p>
                    </div>
                </div>
                {canAsk ? (
                    <button type="button" onClick={ask}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-blue-800">
                        <Plus className="size-3.5" aria-hidden="true" /> Poser une question
                    </button>
                ) : collective?.joinAction}
            </div>

            {/* Recherche & onglets */}
            <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-4">
                <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
                        placeholder={collective ? `Rechercher une question dans ${collective.name}…` : "Rechercher une question, un extrait, un membre ou une techno…"}
                        aria-label="Rechercher dans les Questions & Réponses"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div role="tablist" aria-label="Filtrer les questions" className="flex items-center gap-1 overflow-x-auto text-xs font-medium">
                        {QA_TABS.filter((t) => !t.authOnly || authed).map((t) => (
                            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => changeTab(t.id)}
                                className={`shrink-0 rounded-md px-3 py-1.5 whitespace-nowrap transition-colors ${
                                    tab === t.id ? "bg-slate-900 font-semibold text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>
                                {t.label}
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-blue-700">
                        {kind && onKind && <button type="button" onClick={() => onKind("")} className="hover:underline">{QUESTION_KINDS[kind].short} ×</button>}
                        {technology && onTechnology && <button type="button" onClick={() => onTechnology("")} className="hover:underline">Filtre #{technology} ×</button>}
                    </div>
                </div>
            </div>

            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {loading && page === 1 ? (
                <div className="space-y-4" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl bg-slate-100" />)}</div>
            ) : items.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                    <p className="font-display text-base font-semibold text-slate-900">Aucune question trouvée pour ces critères</p>
                    <p className="mt-1 text-sm text-slate-500">Modifiez les filtres ou posez une question technique avec un extrait de code.</p>
                    <div className="mt-4 flex items-center justify-center gap-3">
                        <button type="button" onClick={reset} className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">Réinitialiser</button>
                        {canAsk && <button type="button" onClick={ask} className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800">Poser une question</button>}
                    </div>
                </div>
            ) : (
                <>
                    <p className="text-xs text-slate-500 tabular-nums">{count} question{count > 1 ? "s" : ""}</p>
                    {items.map((question) => (
                        <QuestionCard key={question.id} question={question} canVote={canAsk} onChange={replace}
                            onTechnology={onTechnology} />
                    ))}
                    {items.length < count && (
                        <div className="text-center">
                            <button type="button" disabled={loading} onClick={() => setPage((p) => p + 1)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                {loading ? "Chargement…" : "Afficher plus"}
                            </button>
                        </div>
                    )}
                </>
            )}

            <Modal open={composing} onClose={() => setComposing(false)} size="lg"
                title={collective ? `Poser une question · ${collective.name}` : "Poser une question publique"}
                description="Un titre précis et un extrait de code obtiennent de meilleures réponses.">
                {composing && (
                    <QuestionComposer collective={collective?.slug} onCancel={() => setComposing(false)}
                        onDone={(question) => { setComposing(false); onCreated?.(); router.push(questionHref(question.id)); }} />
                )}
            </Modal>
        </div>
    );
}
