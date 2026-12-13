"use client";

import { useEffect, useState } from "react";
import { Code2, Lock, MessageSquare } from "lucide-react";

import { useSession } from "@/features/auth/components/SessionProvider";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import { canModerate, POST_KINDS } from "../constants";
import { createPost, listPosts } from "../services/collectives-service";
import type { Collective, CollectivePost, CollectivePostKind } from "../types";
import { DiscussionCard } from "./DiscussionCard";

/** Onglet « Discussions » : compositeur, filtres par type, fil social. */
export function DiscussionsTab({ collective, onActivity }: { collective: Collective; onActivity: () => void }) {
    const isMember = Boolean(collective.viewer.role);
    const [kind, setKind] = useState<CollectivePostKind | "">("");
    const [page, setPage] = useState(1);
    const [posts, setPosts] = useState<CollectivePost[]>([]);
    const [count, setCount] = useState(0);
    const [loadedKey, setLoadedKey] = useState("");
    const [error, setError] = useState<string | null>(null);
    const key = `${collective.slug}:${kind}:${page}`;

    useEffect(() => {
        const controller = new AbortController();
        const requestKey = `${collective.slug}:${kind}:${page}`;
        listPosts(collective.slug, { kind, page }, controller.signal)
            .then((data) => {
                setPosts((previous) => (page === 1 ? data.results : [...previous, ...data.results]));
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
    }, [collective.slug, kind, page]);

    const loading = loadedKey !== key;
    const replace = (post: CollectivePost) => setPosts((list) => list.map((p) => (p.id === post.id ? post : p)));
    const sorted = [...posts].sort((a, b) => Number(b.is_pinned) - Number(a.is_pinned));

    return (
        <div className="space-y-5">
            {isMember && !collective.is_archived && (
                <Composer collective={collective} onCreated={(post) => {
                    setPosts((list) => [post, ...list]);
                    setCount((n) => n + 1);
                    onActivity();
                }} />
            )}

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Types de discussion">
                {([["", "Toutes"], ...Object.entries(POST_KINDS).map(([k, v]) => [k, v.label])] as [CollectivePostKind | "", string][]).map(([value, label]) => (
                    <button key={value || "all"} type="button" role="tab" aria-selected={kind === value} onClick={() => { setKind(value); setPage(1); }}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${kind === value ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"}`}>
                        {label}
                    </button>
                ))}
            </div>

            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            {loading && page === 1 ? (
                <div className="space-y-4" aria-busy="true">{[0, 1].map((i) => <div key={i} className="h-48 animate-pulse rounded-xl bg-slate-100" />)}</div>
            ) : sorted.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                    <MessageSquare className="mx-auto size-8 text-slate-300" aria-hidden="true" />
                    <p className="mt-3 font-display text-sm font-semibold text-slate-900">
                        {kind ? "Aucune discussion de ce type" : "Aucune discussion pour l'instant"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                        {isMember ? "Lancez la conversation : une question, une astuce, un retour d'expérience…" : "Rejoignez le collectif pour lancer la première."}
                    </p>
                </div>
            ) : (
                <>
                    {sorted.map((post) => (
                        <DiscussionCard key={post.id} slug={collective.slug} post={post} isMember={isMember && !collective.is_archived}
                            onChange={replace} onDelete={(id) => { setPosts((list) => list.filter((p) => p.id !== id)); setCount((n) => n - 1); }} />
                    ))}
                    {posts.length < count && (
                        <div className="text-center">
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

/** Compositeur replié (« Lancer une discussion… ») qui s'ouvre au clic, comme un réseau social. */
function Composer({ collective, onCreated }: { collective: Collective; onCreated: (post: CollectivePost) => void }) {
    const { user } = useSession();
    const [open, setOpen] = useState(false);
    const [kind, setKind] = useState<CollectivePostKind>("debate");
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [showCode, setShowCode] = useState(false);
    const [code, setCode] = useState("");
    const [filename, setFilename] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const name = user?.display || user?.username || "";
    const kinds = (Object.keys(POST_KINDS) as CollectivePostKind[]).filter((k) => k !== "announcement" || canModerate(collective.viewer.role));

    const reset = () => { setTitle(""); setContent(""); setCode(""); setFilename(""); setShowCode(false); setKind("debate"); setOpen(false); };
    const submit = async () => {
        if (title.trim().length < 3) return setError("Donnez un titre (3 caractères minimum).");
        if (!content.trim()) return setError("Écrivez le contenu de la discussion.");
        setPending(true);
        setError(null);
        try {
            onCreated(await createPost(collective.slug, { kind, title, content, code, code_filename: filename }));
            reset();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    };

    if (!open) {
        return (
            <button type="button" onClick={() => setOpen(true)}
                className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-blue-300">
                <ProfileAvatar name={name} />
                <span className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-400">
                    Lancer une discussion dans {collective.name}…
                </span>
            </button>
        );
    }

    return (
        <section aria-label="Nouvelle discussion" className="rounded-xl border border-blue-200 bg-white p-4 ring-1 ring-blue-100">
            <div className="flex items-center gap-3">
                <ProfileAvatar name={name} />
                <div className="flex flex-wrap gap-1.5">
                    {kinds.map((k) => (
                        <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
                            className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${kind === k ? POST_KINDS[k].badge + " ring-1 ring-current" : "text-slate-500 hover:bg-slate-100"}`}>
                            {POST_KINDS[k].label}
                        </button>
                    ))}
                </div>
            </div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} autoFocus
                placeholder="Titre de la discussion" aria-label="Titre de la discussion"
                className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold focus:border-blue-600 focus:outline-none" />
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4} maxLength={5000}
                placeholder="Partagez votre question, votre astuce, votre retour d'expérience…" aria-label="Contenu de la discussion"
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
            {showCode && (
                <div className="mt-2 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
                    <input value={filename} onChange={(e) => setFilename(e.target.value)} placeholder="Nom du fichier (ex. views.py)" aria-label="Nom du fichier"
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs focus:outline-none" />
                    <textarea value={code} onChange={(e) => setCode(e.target.value)} rows={5} placeholder="Collez votre code…" aria-label="Code"
                        className="w-full rounded-md border border-slate-200 bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-100 focus:outline-none" />
                </div>
            )}
            {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
            <div className="mt-3 flex items-center justify-between">
                <button type="button" onClick={() => setShowCode((s) => !s)} aria-pressed={showCode}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ${showCode ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-100"}`}>
                    <Code2 className="size-3.5" aria-hidden="true" /> Code
                </button>
                <div className="flex gap-2">
                    <button type="button" onClick={reset} className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">Annuler</button>
                    <button type="button" onClick={() => void submit()} disabled={pending}
                        className="rounded-lg bg-blue-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                        {pending ? "Publication…" : "Publier"}
                    </button>
                </div>
            </div>
        </section>
    );
}

/** Barrière d'accès (maquette) : contenu réservé aux membres. */
export function LockedContent({ collective, action }: { collective: Collective; action: React.ReactNode }) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <Lock className="size-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-base font-bold text-slate-900">Espace réservé aux membres de {collective.name}</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                Les discussions, les Q&amp;R et les ressources de ce collectif ne sont visibles qu&apos;une fois votre adhésion acceptée.
            </p>
            <div className="mt-5 flex justify-center">{action}</div>
        </section>
    );
}
