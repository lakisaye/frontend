"use client";

import {
    AlertTriangle, Braces, ChevronRight, Eye, EyeOff, FlaskConical, History, KeyRound, Layers, Loader2, Play, Plus,
    RotateCcw, Search, Send, ShieldCheck, Trash2,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Card, CardHeader, PageHeaderCard } from "@/components/shared/Card";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/shared/skeletons";
import { Hint } from "@/components/shared/Hint";
import { Switch } from "@/components/ui/switch";
import { getErrorMessage } from "@/lib/api/errors";

import { METHOD_BADGE } from "../constants";
import { addressMoved } from "../history";
import {
    METHODS, MASK, WITH_BODY, defaultAuth, draftFromCall, draftFromEndpoint, emptyDraft, fillPath, formatBytes, isJson,
    kv, loadAuth, pathTokens, prettyJson, resolvedUrl, saveAuth, statusTone, toRequest, unsupportedAuth,
    type KeyValue, type PlaygroundAuth, type PlaygroundDraft,
} from "../playground";
import { apiKeys, apiQuery, apisQuery, playgroundHistoryQuery } from "../queries";
import { clearPlaygroundHistory, deletePlaygroundCall, runPlayground } from "../services/apis-service";
import type { Api, HttpMethod, PlaygroundCall, PlaygroundResult } from "../types";
import { JsonViewer } from "./JsonViewer";
import { ApiMonogram, ApisShell, EmptyState } from "./shared";

type ConfigTab = "params" | "headers" | "auth" | "body";

const input = "rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none";
/** Playground (/explore/playground?api=slug&endpoint=id) : appels réels relayés par le serveur. */
export function Playground() {
    const params = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();
    const slug = params.get("api") ?? "";
    const endpointId = params.get("endpoint") ?? "";
    const apiState = useQuery({ ...apiQuery(slug), enabled: Boolean(slug) });
    const api = apiState.data ?? null;

    const select = (next: { api?: string; endpoint?: string }) => {
        const search = new URLSearchParams();
        if (next.api) search.set("api", next.api);
        if (next.endpoint) search.set("endpoint", next.endpoint);
        router.replace(`${pathname}${search.size ? `?${search}` : ""}`, { scroll: false });
    };

    return (
        <ApisShell active="playground">
            <PageHeaderCard eyebrow="Outils" title="API Playground"
                description="Testez les API du catalogue avec de vraies requêtes : elles passent par Lakisaye, qui n'appelle que l'adresse déclarée par l'API." />
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <aside className="space-y-5 lg:col-span-4 xl:col-span-3">
                    <ApiPicker api={api} onSelect={(next) => select({ api: next })} />
                    {api && <EndpointList api={api} activeId={endpointId} onSelect={(id) => select({ api: api.slug, endpoint: id })} />}
                    <HistoryCard onLoad={(call) => select({ api: call.api.slug, endpoint: `call:${call.id}` })} />
                </aside>
                <div className="lg:col-span-8 xl:col-span-9">
                    {!slug ? (
                        <EmptyState icon={<FlaskConical className="size-6" />} title="Choisissez une API à tester">
                            Cherchez-la à gauche, ou ouvrez sa fiche et cliquez sur « Tester » à côté d&apos;un endpoint.
                        </EmptyState>
                    ) : apiState.isPending ? (
                        <Skeleton className="h-96 rounded-xl" />
                    ) : !api ? (
                        <EmptyState icon={<AlertTriangle className="size-6" />} title="API introuvable">
                            Elle n&apos;existe pas, ou elle est privée. {apiState.error ? getErrorMessage(apiState.error) : ""}
                        </EmptyState>
                    ) : (
                        <Workbench key={api.slug} api={api} endpointId={endpointId} />
                    )}
                </div>
            </div>
        </ApisShell>
    );
}

// --- Colonne de gauche ---------------------------------------------------------------------

function ApiPicker({ api, onSelect }: { api: Api | null; onSelect: (slug: string) => void }) {
    const [search, setSearch] = useState("");
    const [choosing, setChoosing] = useState(false);
    const open = choosing || !api;
    const setOpen = setChoosing;
    const results = useQuery({ ...apisQuery({ search, sort: "popular" }), enabled: open });
    return (
        <Card className="p-4">
            <CardHeader title={<span className="inline-flex items-center gap-2 text-sm"><Layers className="size-4 text-emerald-600" aria-hidden="true" />API testée</span>}
                action={api && !open ? <button type="button" onClick={() => setOpen(true)} className="text-xs font-semibold text-blue-700 hover:underline">Changer</button> : null} />
            {api && !open ? (
                <Link href={`/apis/${api.slug}`} className="mt-3 flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-2.5 hover:border-blue-200">
                    <ApiMonogram name={api.name} tone={api.tone} size="sm" />
                    <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-slate-900">{api.name}</span>
                        <span className="block truncate font-mono text-[11px] text-slate-500">{api.version} · {api.auth_label}</span>
                    </span>
                </Link>
            ) : (
                <div className="mt-3">
                    <label className="relative block">
                        <span className="sr-only">Chercher une API</span>
                        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Chercher une API…" autoFocus={Boolean(api)}
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs focus:border-blue-600 focus:outline-none" />
                    </label>
                    <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto">
                        {results.data?.results.slice(0, 8).map((item) => (
                            <li key={item.slug}>
                                <button type="button" onClick={() => { onSelect(item.slug); setOpen(false); setSearch(""); }}
                                    className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-slate-100">
                                    <ApiMonogram name={item.name} tone={item.tone} size="sm" />
                                    <span className="min-w-0">
                                        <span className="block truncate text-xs font-semibold text-slate-900">{item.name}</span>
                                        <span className="block truncate text-[11px] text-slate-500">{item.endpoints_count} endpoint{item.endpoints_count > 1 ? "s" : ""} · {item.auth_label}</span>
                                    </span>
                                </button>
                            </li>
                        ))}
                        {results.data && results.data.results.length === 0 && <li className="px-2 py-3 text-xs text-slate-500">Aucune API trouvée.</li>}
                        {results.isPending && <li><Skeleton className="h-24 rounded-lg" /></li>}
                    </ul>
                    {api && <button type="button" onClick={() => setOpen(false)} className="mt-2 text-xs text-slate-500 hover:text-slate-800">Annuler</button>}
                </div>
            )}
        </Card>
    );
}

function EndpointList({ api, activeId, onSelect }: { api: Api; activeId: string; onSelect: (id: string) => void }) {
    return (
        <Card className="p-4">
            <CardHeader title={<span className="text-sm">Endpoints documentés</span>} />
            {api.endpoints.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">Aucun endpoint documenté : saisissez le chemin à la main.</p>
            ) : (
                <ul className="mt-3 max-h-80 space-y-1 overflow-y-auto pr-1">
                    {api.endpoints.map((ep) => {
                        const method = (ep.method ?? "GET") as HttpMethod;
                        const on = ep.id === activeId;
                        return (
                            <li key={ep.id}>
                                <Hint label={ep.summary || ep.path} side="right">
                                    <button type="button" onClick={() => onSelect(ep.id)} aria-current={on || undefined}
                                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${on ? "bg-blue-50" : "hover:bg-slate-100"}`}>
                                        <span className="flex min-w-0 items-center gap-2">
                                            <span className={`w-14 shrink-0 rounded border px-1 py-0.5 text-center font-mono text-[10px] font-bold ${METHOD_BADGE[method]}`}>{method}</span>
                                            <span className="truncate font-mono text-[11px] text-slate-700">{ep.path}</span>
                                        </span>
                                        <ChevronRight className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                                    </button>
                                </Hint>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}

const ago = (date: string) => {
    const minutes = Math.round((Date.now() - new Date(date).getTime()) / 60_000);
    if (minutes < 1) return "à l'instant";
    if (minutes < 60) return `il y a ${minutes} min`;
    if (minutes < 60 * 24) return `il y a ${Math.round(minutes / 60)} h`;
    return new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};

function HistoryCard({ onLoad }: { onLoad: (call: PlaygroundCall) => void }) {
    const queryClient = useQueryClient();
    const history = useQuery(playgroundHistoryQuery());
    const refresh = () => void queryClient.invalidateQueries({ queryKey: apiKeys.playgroundHistory() });
    const remove = useMutation({ mutationFn: deletePlaygroundCall, onSettled: refresh });
    const clear = useMutation({ mutationFn: () => clearPlaygroundHistory(), onSettled: refresh });
    const [confirming, setConfirming] = useState(false);
    const calls = history.data?.results ?? [];
    return (
        <Card className="p-4">
            <CardHeader title={<span className="inline-flex items-center gap-2 text-sm"><History className="size-4 text-blue-700" aria-hidden="true" />Historique ({calls.length})</span>}
                description="30 jours, 100 appels. Sans clé ni réponse."
                action={calls.length > 0 ? (
                    confirming ? (
                        <span className="flex items-center gap-1 text-xs">
                            <button type="button" onClick={() => { clear.mutate(); setConfirming(false); }} className="font-semibold text-rose-700 hover:underline">Tout effacer</button>
                            <button type="button" onClick={() => setConfirming(false)} className="text-slate-500">Annuler</button>
                        </span>
                    ) : (
                        <button type="button" onClick={() => setConfirming(true)} className="text-xs text-slate-500 hover:text-rose-700">Effacer</button>
                    )
                ) : null} />
            {history.isPending ? (
                <Skeleton className="mt-3 h-24 rounded-lg" />
            ) : calls.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">Vos appels apparaîtront ici.</p>
            ) : (
                <ul className="mt-3 max-h-96 space-y-1.5 overflow-y-auto pr-1">
                    {calls.map((call) => (
                        <li key={call.id} className="group flex items-start gap-1 rounded-lg border border-slate-100 bg-slate-50 p-2 hover:border-blue-200">
                            <button type="button" onClick={() => onLoad(call)} className="min-w-0 flex-1 text-left" title="Recharger cette requête">
                                <span className="flex items-center gap-1.5">
                                    <span className={`rounded border px-1 font-mono text-[10px] font-bold ${METHOD_BADGE[call.method as HttpMethod]}`}>{call.method}</span>
                                    <span className={`rounded border px-1 font-mono text-[10px] font-semibold ${statusTone(call.status_code)}`}>{call.status_code ?? "échec"}</span>
                                    <span className="truncate text-[11px] font-semibold text-slate-800">{call.api.name}</span>
                                </span>
                                <span className="mt-0.5 block truncate font-mono text-[11px] text-slate-500">{call.path}</span>
                                <span className="block text-[10px] text-slate-400">{ago(call.created_at)} · {call.duration_ms} ms{call.target === "sandbox" ? " · bac à sable" : ""}</span>
                            </button>
                            <button type="button" onClick={() => remove.mutate(call.id)} aria-label={`Effacer l'appel ${call.method} ${call.path}`}
                                className="touch-target rounded p-1 text-slate-400 opacity-60 group-hover:opacity-100 hover:text-rose-600 [@media(hover:none)]:opacity-100">
                                <Trash2 className="size-3" aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}

// --- Zone principale -----------------------------------------------------------------------

function Workbench({ api, endpointId }: { api: Api; endpointId: string }) {
    const queryClient = useQueryClient();
    const [draft, setDraft] = useState<PlaygroundDraft>(() => emptyDraft(api));
    // Clé de l'onglet (sessionStorage) : le plan de travail n'est rendu qu'après le chargement de l'API, côté client.
    const [auth, setAuthState] = useState<PlaygroundAuth>(() => loadAuth(api.slug, defaultAuth(api.auth_method)));
    const setAuth = (next: PlaygroundAuth) => { setAuthState(next); saveAuth(api.slug, next); };
    const [tab, setTab] = useState<ConfigTab>("params");
    const [result, setResult] = useState<PlaygroundResult | null>(null);
    const history = useQuery(playgroundHistoryQuery());

    // Endpoint choisi (?endpoint=id) ou appel de l'historique (?endpoint=call:id) : on recharge
    // le formulaire pendant le rendu, une seule fois par sélection (pas d'effet en cascade).
    const [loadedFor, setLoadedFor] = useState("");
    if (endpointId !== loadedFor) {
        const call = endpointId.startsWith("call:") ? history.data?.results.find((c) => `call:${c.id}` === endpointId) : undefined;
        const picked = call ? null : api.endpoints.find((ep) => ep.id === endpointId);
        // Un appel de l'historique attend que la liste soit chargée.
        if (!endpointId.startsWith("call:") || call || !history.isPending) {
            setLoadedFor(endpointId);
            if (call) {
                setDraft(draftFromCall(call));
                setResult(null);
            } else if (picked) {
                const method = (picked.method ?? "GET") as HttpMethod;
                const hasParams = pathTokens(picked.path).length > 0 || (picked.parameters ?? []).some((p) => p.location === "query");
                setDraft(draftFromEndpoint(api, picked, draft.target));
                setTab(!hasParams && WITH_BODY.has(method) ? "body" : "params");
                setResult(null);
            }
        }
    }

    const send = useMutation({
        mutationFn: () => runPlayground(api.slug, toRequest(draft, auth)),
        onSuccess: (data) => setResult(data),
        onSettled: () => void queryClient.invalidateQueries({ queryKey: apiKeys.playgroundHistory() }),
    });

    const moved = addressMoved(api);
    const base = draft.target === "sandbox" && api.sandbox_url ? api.sandbox_url : api.base_url;
    const tokens = pathTokens(draft.path);
    const missing = tokens.filter((name) => !draft.pathParams[name]?.trim());
    const endpoint = api.endpoints.find((ep) => ep.id === endpointId);
    const set = (patch: Partial<PlaygroundDraft>) => setDraft((current) => ({ ...current, ...patch }));

    return (
        <div className="space-y-5">
            <Card className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5 text-xs">
                    <span className="font-semibold text-slate-900">{api.name}</span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="font-mono text-slate-500">{api.version}</span>
                    {endpoint && <><span className="text-slate-400" aria-hidden="true">·</span><span className="truncate text-slate-600">{endpoint.summary}</span></>}
                </div>
                <div role="radiogroup" aria-label="Environnement appelé" className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-[11px]">
                    {(["sandbox", "base"] as const).map((target) => {
                        const disabled = target === "sandbox" && !api.sandbox_url;
                        const on = draft.target === target;
                        return (
                            <button key={target} type="button" role="radio" aria-checked={on} disabled={disabled}
                                title={disabled ? "Cette API ne déclare pas de bac à sable" : undefined}
                                onClick={() => set({ target })}
                                className={`rounded-md px-2.5 py-1 font-medium disabled:cursor-not-allowed disabled:opacity-40 ${on ? (target === "base" ? "bg-white text-amber-700 shadow-xs" : "bg-white text-emerald-700 shadow-xs") : "text-slate-500"}`}>
                                {target === "sandbox" ? "Bac à sable" : "Production"}
                            </button>
                        );
                    })}
                </div>
            </Card>

            {moved && (
                <p role="status" className="rounded-lg bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                    L&apos;adresse de cette API a changé le {moved}. Vérifiez-la avant d&apos;envoyer votre clé.
                </p>
            )}
            {draft.target === "base" && (api.sandbox_url || WITH_BODY.has(draft.method)) && (
                <p role="status" className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
                    <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                    {api.sandbox_url
                        ? "Vous appelez la production : les requêtes POST, PUT, PATCH et DELETE agissent sur de vraies données."
                        : `Cette API n'a pas de bac à sable : une requête ${draft.method} agit sur ses vraies données.`}
                </p>
            )}

            <Card className="p-4">
                <form onSubmit={(e) => { e.preventDefault(); if (!send.isPending) send.mutate(); }}
                    className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 focus-within:border-blue-600">
                        <OptionSelect aria-label="Méthode HTTP" value={draft.method} onValueChange={(v) => set({ method: v as HttpMethod })}
                            className="border-r border-slate-200 bg-white px-3 py-2.5 font-mono text-xs font-bold text-slate-800 focus:outline-none">
                            {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                        </OptionSelect>
                        <span className="hidden max-w-[40%] shrink truncate pl-3 font-mono text-xs text-slate-400 md:inline" title={base}>{base.replace(/\/+$/, "")}</span>
                        <input type="text" value={draft.path} onChange={(e) => set({ path: e.target.value })} aria-label="Chemin de la requête" placeholder="/ressource"
                            spellCheck={false} className="min-w-0 flex-1 bg-transparent px-1.5 py-2.5 font-mono text-xs text-slate-900 focus:outline-none md:pl-0.5" />
                    </div>
                    <button type="submit" disabled={send.isPending}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                        {send.isPending ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Send className="size-3.5" aria-hidden="true" />}
                        {send.isPending ? "Envoi…" : "Envoyer"}
                    </button>
                </form>
                <div className="mt-2.5 flex items-center gap-2 overflow-x-auto text-[11px] text-slate-500">
                    <span className="shrink-0 font-semibold">URL appelée :</span>
                    <code className="truncate font-mono text-slate-700">{resolvedUrl(base, draft, auth)}</code>
                </div>
                {missing.length > 0 && (
                    <p className="mt-2 text-[11px] text-amber-700">À compléter dans Params : {missing.map((name) => `{${name}}`).join(", ")}</p>
                )}

                <div className="mt-4 border-t border-slate-100 pt-3">
                    <Tabs value={tab} onValueChange={(v) => setTab(v as ConfigTab)}>
                        <TabsList variant="soft" aria-label="Configuration de la requête" className="flex-wrap border-b border-slate-100 pb-2 text-xs">
                            {([
                                ["params", `Params (${tokens.length + draft.query.filter((p) => p.enabled && p.key).length})`],
                                ["headers", `Headers (${draft.headers.filter((h) => h.enabled && h.key).length})`],
                                ["auth", auth.type !== "none" && auth.value ? "Authentification ✓" : "Authentification"],
                                ["body", "Body"],
                            ] as [ConfigTab, string][]).map(([id, label]) => (
                                <TabsTrigger key={id} value={id} className="rounded-md">{label}</TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>
                    <div className="pt-4">
                        {tab === "params" && (
                            <div className="space-y-5">
                                {tokens.length > 0 && (
                                    <div>
                                        <h3 className="mb-2 text-xs font-semibold text-slate-800">Paramètres de chemin</h3>
                                        <div className="space-y-2">
                                            {tokens.map((name) => (
                                                <label key={name} className="flex items-center gap-2">
                                                    <span className="w-32 shrink-0 truncate font-mono text-xs text-slate-600">{`{${name}}`}</span>
                                                    <input type="text" value={draft.pathParams[name] ?? ""} placeholder="valeur"
                                                        onChange={(e) => set({ pathParams: { ...draft.pathParams, [name]: e.target.value } })}
                                                        className={`${input} min-w-0 flex-1`} />
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <div>
                                    <h3 className="mb-2 text-xs font-semibold text-slate-800">Paramètres de requête</h3>
                                    <PairsEditor items={draft.query} onChange={(query) => set({ query })} addLabel="Ajouter un paramètre" />
                                </div>
                            </div>
                        )}
                        {tab === "headers" && (
                            <div>
                                <h3 className="mb-2 text-xs font-semibold text-slate-800">En-têtes HTTP</h3>
                                <PairsEditor items={draft.headers} onChange={(headers) => set({ headers })} addLabel="Ajouter un en-tête" />
                                <p className="mt-3 text-[11px] text-slate-500">Host, Cookie et les en-têtes de proxy sont gérés par le Playground. Vos cookies Lakisaye ne sont jamais transmis.</p>
                            </div>
                        )}
                        {tab === "auth" && <AuthEditor api={api} auth={auth} onChange={setAuth} />}
                        {tab === "body" && (
                            <BodyEditor method={draft.method} body={draft.body} onChange={(body) => set({ body })} />
                        )}
                    </div>
                </div>
            </Card>

            <ResponseCard result={result} pending={send.isPending} error={send.error ? getErrorMessage(send.error) : null}
                path={fillPath(draft.path, draft.pathParams)} />
        </div>
    );
}

function PairsEditor({ items, onChange, addLabel }: { items: KeyValue[]; onChange: (items: KeyValue[]) => void; addLabel: string }) {
    const update = (id: string, patch: Partial<KeyValue>) => onChange(items.map((row) => (row.id === id ? { ...row, ...patch } : row)));
    return (
        <div className="space-y-2">
            {items.length === 0 && <p className="py-1 text-xs text-slate-500">Aucune entrée.</p>}
            {items.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                    <Switch checked={item.enabled} onCheckedChange={(checked) => update(item.id, { enabled: checked })}
                        aria-label={`Envoyer ${item.key || "cette ligne"}`} />
                    <input type="text" value={item.key} onChange={(e) => update(item.id, { key: e.target.value })} placeholder="Clé" aria-label="Clé"
                        className={`${input} min-w-0 flex-1`} />
                    <input type="text" value={item.value} onChange={(e) => update(item.id, { value: e.target.value })} placeholder="Valeur" aria-label="Valeur"
                        className={`${input} min-w-0 flex-1`} />
                    <button type="button" onClick={() => onChange(items.filter((row) => row.id !== item.id))} aria-label="Supprimer la ligne"
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                        <Trash2 className="size-3.5" aria-hidden="true" />
                    </button>
                </div>
            ))}
            <button type="button" onClick={() => onChange([...items, kv()])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                <Plus className="size-3.5" aria-hidden="true" />{addLabel}
            </button>
        </div>
    );
}

function AuthEditor({ api, auth, onChange }: { api: Api; auth: PlaygroundAuth; onChange: (auth: PlaygroundAuth) => void }) {
    const [visible, setVisible] = useState(false);
    return (
        <div className="space-y-4">
            {unsupportedAuth(api.auth_method) && (
                <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    Cette API utilise « {api.auth_label} », que le Playground ne gère pas encore : seuls les endpoints publics fonctionneront.
                </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                    <span className="block text-xs font-semibold text-slate-800">Type</span>
                    <OptionSelect value={auth.type} onValueChange={(v) => onChange({ ...auth, type: v as PlaygroundAuth["type"], name: auth.name || "X-API-Key" })}
                        className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none">
                        <option value="none">Aucune</option>
                        <option value="bearer">Bearer (jeton)</option>
                        <option value="api_key">Clé d&apos;API</option>
                    </OptionSelect>
                </label>
                {auth.type === "api_key" && (
                    <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                            <span className="block text-xs font-semibold text-slate-800">Nom</span>
                            <input type="text" value={auth.name} onChange={(e) => onChange({ ...auth, name: e.target.value })} className={`${input} mt-1.5 w-full py-2`} />
                        </label>
                        <label className="block">
                            <span className="block text-xs font-semibold text-slate-800">Envoyée en</span>
                            <OptionSelect value={auth.location} onValueChange={(v) => onChange({ ...auth, location: v as PlaygroundAuth["location"] })}
                                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-blue-600 focus:outline-none">
                                <option value="header">En-tête</option>
                                <option value="query">Paramètre d&apos;URL</option>
                            </OptionSelect>
                        </label>
                    </div>
                )}
            </div>
            {auth.type !== "none" && (
                <label className="block">
                    <span className="block text-xs font-semibold text-slate-800">{auth.type === "bearer" ? "Jeton" : "Clé"}</span>
                    <span className="mt-1.5 flex items-center gap-2">
                        <input type={visible ? "text" : "password"} value={auth.value} onChange={(e) => onChange({ ...auth, value: e.target.value })}
                            autoComplete="off" spellCheck={false} placeholder={auth.type === "bearer" ? "eyJhbGciOi…" : "sk_test_…"}
                            className={`${input} min-w-0 flex-1 py-2`} />
                        <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? "Masquer la clé" : "Afficher la clé"}
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                            {visible ? <EyeOff className="size-3.5" aria-hidden="true" /> : <Eye className="size-3.5" aria-hidden="true" />}
                        </button>
                    </span>
                </label>
            )}
            <p className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                La clé reste dans cet onglet (effacée à sa fermeture). Lakisaye la transmet à l&apos;API sans jamais l&apos;enregistrer ; elle n&apos;apparaît pas dans l&apos;historique.
                {auth.value && (
                    <button type="button" onClick={() => onChange({ ...auth, value: "" })} className="ml-auto shrink-0 inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-rose-700">
                        <KeyRound className="size-3" aria-hidden="true" />Oublier
                    </button>
                )}
            </p>
        </div>
    );
}

function BodyEditor({ method, body, onChange }: { method: HttpMethod; body: string; onChange: (body: string) => void }) {
    if (!WITH_BODY.has(method)) {
        return <p className="py-2 text-xs text-slate-500">Une requête GET n&apos;envoie pas de corps.</p>;
    }
    const invalid = body.trim() !== "" && !isJson(body);
    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800">Corps JSON</span>
                <button type="button" onClick={() => onChange(prettyJson(body))} disabled={invalid || !body.trim()}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                    <Braces className="size-3.5" aria-hidden="true" />Formater
                </button>
            </div>
            <textarea rows={9} value={body} onChange={(e) => onChange(e.target.value)} aria-label="Corps JSON de la requête" spellCheck={false}
                placeholder={'{\n  "montant": 4500\n}'}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300 focus:border-blue-600 focus:outline-none" />
            {invalid && <p className="text-[11px] text-amber-700">Ce n&apos;est pas du JSON valide : il sera envoyé tel quel.</p>}
        </div>
    );
}

function ResponseCard({ result, pending, error, path }: { result: PlaygroundResult | null; pending: boolean; error: string | null; path: string }) {
    const [tab, setTab] = useState<"body" | "headers">("body");
    const [raw, setRaw] = useState(false);
    const json = result?.body && isJson(result.body) ? prettyJson(result.body) : null;
    let content: ReactNode;
    if (pending) {
        content = (
            <div className="flex h-48 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500">
                <Loader2 className="mr-2 size-4 animate-spin text-blue-600" aria-hidden="true" />Appel de {path}…
            </div>
        );
    } else if (error) {
        content = <p role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>;
    } else if (!result) {
        content = (
            <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
                <Play className="size-5 text-slate-300" aria-hidden="true" />
                Envoyez la requête pour voir la réponse de l&apos;API.
            </div>
        );
    } else if (result.error && !result.status_code) {
        content = <p role="alert" className="flex items-start gap-2 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700"><AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{result.error_message}</p>;
    } else if (tab === "headers") {
        content = (
            <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-2.5 font-semibold">En-tête</th><th className="px-4 py-2.5 font-semibold">Valeur</th></tr></thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                        {result.headers.map((h, index) => (
                            <tr key={`${h.name}-${index}`}><td className="px-4 py-2 font-medium text-slate-800">{h.name}</td><td className="break-all px-4 py-2 text-slate-600">{h.value}</td></tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    } else if (result.error === "too_large") {
        content = <p role="alert" className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">{result.error_message}</p>;
    } else if (result.body === null) {
        content = <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">Réponse non textuelle ({result.content_type || "type inconnu"}) : le Playground n&apos;affiche que le JSON et le texte.</p>;
    } else if (!result.body) {
        content = <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">Réponse vide.</p>;
    } else {
        content = <JsonViewer code={json && !raw ? json : result.body} label={result.content_type || "text/plain"} colored={Boolean(json) && !raw} />;
    }
    return (
        <Card className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <h2 className="inline-flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                    <Play className="size-3.5 text-blue-600" aria-hidden="true" />Réponse
                </h2>
                {result && !pending && (
                    <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                        <span className={`rounded border px-2 py-0.5 font-mono font-semibold ${statusTone(result.status_code)}`}>
                            {result.status_code ? `${result.status_code} ${result.reason}` : "Échec"}
                        </span>
                        <span className="font-mono text-slate-500">Temps : <strong className="text-slate-800">{result.call.duration_ms} ms</strong></span>
                        <span className="font-mono text-slate-500">Taille : <strong className="text-slate-800">{formatBytes(result.call.response_size)}</strong></span>
                    </div>
                )}
            </div>
            {result && !pending && result.status_code && (
                <div className="mt-3 flex items-center justify-between gap-2">
                    <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
                        <TabsList variant="soft" aria-label="Réponse" className="text-xs">
                            <TabsTrigger value="body" className="rounded-md">Corps</TabsTrigger>
                            <TabsTrigger value="headers" className="rounded-md">En-têtes ({result.headers.length})</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    {tab === "body" && json && (
                        <Tabs value={raw ? "raw" : "json"} onValueChange={(v) => setRaw(v === "raw")}>
                            <TabsList variant="segmented" aria-label="Affichage du corps" className="gap-0.5 p-0.5 text-[11px]">
                                <TabsTrigger value="json" className="px-2.5 py-1">JSON formaté</TabsTrigger>
                                <TabsTrigger value="raw" className="px-2.5 py-1">Brut</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    )}
                </div>
            )}
            {result?.status_code && result.status_code >= 300 && result.status_code < 400 && !pending && (
                <p className="mt-3 flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-800">
                    <RotateCcw className="size-3.5" aria-hidden="true" />Redirection non suivie (sécurité) : voir l&apos;en-tête Location.
                </p>
            )}
            <div className="mt-3">{content}</div>
            <p className="mt-3 text-[11px] text-slate-400">Valeurs sensibles masquées dans l&apos;historique ({MASK}).</p>
        </Card>
    );
}
