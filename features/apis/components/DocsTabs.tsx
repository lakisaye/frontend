"use client";

import { Check, ChevronDown, FlaskConical, GitBranch, Lock, Plus, Sparkles, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { ErrorBanner, FormActions, Input, Select, Textarea } from "@/components/forms/fields";
import { CodeSnippet } from "@/components/shared/CodeSnippet";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { canEdit, curlExample, HTTP_METHODS, linesOf, METHOD_BADGE } from "../constants";
import { addEndpoint, addPlan, addVersion, deleteEndpoint, deletePlan, deleteVersion } from "../services/apis-service";
import type { Api, Endpoint, HttpMethod } from "../types";
import { PlaygroundStats } from "./PlaygroundStats";
import { EmptyState } from "./shared";

const card = "surface";

/* ------------------------------------------------------------------ Documentation */

export function DocsTab({ api, onChanged }: { api: Api; onChanged: () => void }) {
    const [adding, setAdding] = useState(false);
    // undefined : premier endpoint ouvert par défaut (y compris juste après le premier ajout) ; null : tout replié.
    const [chosen, setOpen] = useState<string | null | undefined>(undefined);
    const open = chosen === undefined ? (api.endpoints[0]?.id ?? null) : chosen;

    return (
        <div className="space-y-5">
            <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4 text-xs`}>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-slate-600">
                    <span>Authentification : <strong className="text-slate-900">{api.auth_label}</strong></span>
                    <span>Format : <strong className="text-slate-900">{api.data_format_label}</strong></span>
                    {api.openapi_url && (
                        <a href={api.openapi_url} target="_blank" rel="noreferrer" className="font-semibold text-blue-700 hover:underline">
                            Spécification OpenAPI ↗
                        </a>
                    )}
                </div>
                {canEdit(api) && !adding && (
                    <button type="button" onClick={() => setAdding(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 font-semibold text-white hover:bg-blue-800">
                        <Plus className="size-3.5" aria-hidden="true" /> Documenter un endpoint
                    </button>
                )}
            </div>

            {api.can_manage && api.status !== "draft" && <PlaygroundStats slug={api.slug} />}

            {adding && <EndpointForm api={api} onCancel={() => setAdding(false)} onDone={() => { setAdding(false); onChanged(); }} />}

            {api.endpoints.length === 0 && !adding ? (
                <EmptyState icon={<GitBranch className="size-6" />} title="Aucun endpoint documenté">
                    {canEdit(api) ? "Documentez vos endpoints pour aider la communauté à intégrer votre API." : "Le fournisseur n'a pas encore documenté d'endpoint."}
                </EmptyState>
            ) : (
                <ul className="space-y-2.5" aria-label="Endpoints">
                    {api.endpoints.map((endpoint) => (
                        <EndpointRow key={endpoint.id} api={api} endpoint={endpoint} open={open === endpoint.id}
                            onToggle={() => setOpen(open === endpoint.id ? null : endpoint.id)} onChanged={onChanged} />
                    ))}
                </ul>
            )}
        </div>
    );
}

function EndpointRow({ api, endpoint, open, onToggle, onChanged }: {
    api: Api; endpoint: Endpoint; open: boolean; onToggle: () => void; onChanged: () => void;
}) {
    const [pending, setPending] = useState(false);
    const method = (endpoint.method ?? "GET") as HttpMethod;
    const remove = async () => {
        setPending(true);
        try { await deleteEndpoint(endpoint.id); onChanged(); } catch { setPending(false); }
    };
    return (
        <Collapsible open={open} onOpenChange={onToggle} render={<li className={card} />}>
            <CollapsibleTrigger className="flex w-full items-center gap-3 px-4 py-3 text-left">
                <span className={`w-16 shrink-0 rounded border px-1.5 py-0.5 text-center font-mono text-[11px] font-bold ${METHOD_BADGE[method]}`}>{method}</span>
                <code className="truncate font-mono text-sm font-semibold text-slate-900">{endpoint.path}</code>
                <span className="hidden truncate text-sm text-slate-500 sm:inline">{endpoint.summary}</span>
                {endpoint.auth_required && <Lock className="ml-auto size-3.5 shrink-0 text-slate-400" aria-label="Authentification requise" />}
                <ChevronDown className={`size-4 shrink-0 text-slate-400 transition-transform ${endpoint.auth_required ? "" : "ml-auto"} ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </CollapsibleTrigger>
            <CollapsibleContent>
                <div className="space-y-4 border-t border-slate-100 px-4 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <p className="text-sm text-slate-700">{endpoint.description || endpoint.summary}</p>
                        {api.status !== "archived" && (
                            <Link href={`/explore/playground?api=${api.slug}&endpoint=${endpoint.id}`}
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800">
                                <FlaskConical className="size-3.5" aria-hidden="true" /> Tester
                            </Link>
                        )}
                    </div>
                    {(endpoint.parameters?.length ?? 0) > 0 && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <caption className="sr-only">Paramètres</caption>
                                <thead className="text-[11px] uppercase tracking-wider text-slate-500">
                                    <tr><th className="py-1.5 pr-3">Paramètre</th><th className="pr-3">Emplacement</th><th className="pr-3">Type</th><th>Description</th></tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {endpoint.parameters?.map((p) => (
                                        <tr key={`${p.location}-${p.name}`}>
                                            <td className="py-2 pr-3 font-mono font-semibold text-slate-900">{p.name}{p.required && <span className="text-rose-600" title="Obligatoire"> *</span>}</td>
                                            <td className="pr-3 text-slate-600">{p.location}</td>
                                            <td className="pr-3 font-mono text-slate-600">{p.type}</td>
                                            <td className="text-slate-600">{p.description}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        <CodeSnippet title="Requête cURL" language="bash" code={curlExample(api.base_url, method, endpoint.path, endpoint.request_example ?? "")} />
                        {endpoint.response_example && <CodeSnippet title="Exemple de réponse" language="json" code={endpoint.response_example} contentClassName="max-h-96" />}
                    </div>
                    {(endpoint.status_codes?.length ?? 0) > 0 && (
                        <ul className="flex flex-wrap gap-2 text-xs" aria-label="Codes de réponse">
                            {endpoint.status_codes?.map((s) => (
                                <li key={s.code} className="rounded-full border border-slate-200 px-2.5 py-1">
                                    <span className={`font-mono font-bold ${s.code < 300 ? "text-emerald-700" : s.code < 500 ? "text-amber-700" : "text-rose-700"}`}>{s.code}</span>{" "}
                                    <span className="text-slate-600">{s.description}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                    {canEdit(api) && (
                        <div className="flex justify-end">
                            <ConfirmButton onConfirm={() => void remove()} pending={pending} confirmLabel="Confirmer la suppression"
                                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50">
                                <Trash2 className="size-3.5" aria-hidden="true" /> Supprimer l&apos;endpoint
                            </ConfirmButton>
                        </div>
                    )}
                </div>
            </CollapsibleContent>
        </Collapsible>
    );
}

/** Paramètres saisis en ligne : « nom:emplacement:type:obligatoire? — description ». */
function parseParameters(text: string) {
    return linesOf(text, 20).map((line) => {
        const [spec, ...rest] = line.split("—");
        const [name, location = "query", type = "string", flag = ""] = spec.trim().split(":").map((s) => s.trim());
        return {
            name, type: type || "string", required: flag === "requis",
            location: (["path", "query", "header", "body"].includes(location) ? location : "query") as "query",
            description: rest.join("—").trim(), example: "",
        };
    });
}

function EndpointForm({ api, onCancel, onDone }: { api: Api; onCancel: () => void; onDone: () => void }) {
    const [method, setMethod] = useState<HttpMethod>("GET");
    const [path, setPath] = useState("/");
    const [summary, setSummary] = useState("");
    const [description, setDescription] = useState("");
    const [parameters, setParameters] = useState("");
    const [requestExample, setRequestExample] = useState("");
    const [responseExample, setResponseExample] = useState("");
    const [auth, setAuth] = useState(true);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        setErrors({});
        try {
            await addEndpoint(api.slug, {
                method, path: path.trim(), summary: summary.trim(), description: description.trim(), auth_required: auth,
                parameters: parseParameters(parameters), request_example: requestExample, response_example: responseExample,
                status_codes: [{ code: method === "POST" ? 201 : method === "DELETE" ? 204 : 200, description: "Succès" }],
            });
            onDone();
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
            setPending(false);
        }
    };

    return (
        <form onSubmit={(e) => void submit(e)} className={`${card} space-y-4 p-5`} aria-label="Nouvel endpoint">
            {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[8rem_1fr]">
                <Select id="ep-method" label="Méthode" value={method} onValueChange={(v) => setMethod(v as HttpMethod)}>
                    {HTTP_METHODS.map((m) => <option key={m}>{m}</option>)}
                </Select>
                <Input id="ep-path" label="Chemin" value={path} onChange={(e) => setPath(e.target.value)} error={errors.path} required placeholder="/payments/{id}" />
            </div>
            <Input id="ep-summary" label="Résumé" value={summary} onChange={(e) => setSummary(e.target.value)} error={errors.summary} required maxLength={140} placeholder="Initier un paiement Mobile Money" />
            <Textarea id="ep-description" label="Description (facultatif)" value={description} onChange={(e) => setDescription(e.target.value)} />
            <Textarea id="ep-params" label="Paramètres (un par ligne)" value={parameters} onChange={(e) => setParameters(e.target.value)}
                error={errors.parameters} placeholder={"amount:body:number:requis — Montant en CDF\nphone:body:string:requis — Numéro du payeur"}
                hint="Format : nom:emplacement:type:requis — description (emplacement : path, query, header ou body)." />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Textarea id="ep-request" label="Corps de requête (JSON, facultatif)" value={requestExample} onChange={(e) => setRequestExample(e.target.value)} />
                <Textarea id="ep-response" label="Exemple de réponse (facultatif)" value={responseExample} onChange={(e) => setResponseExample(e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
                <Checkbox checked={auth} onCheckedChange={(checked) => setAuth(checked)} />
                Authentification requise
            </label>
            <FormActions pending={pending} onCancel={onCancel} submitLabel="Ajouter l'endpoint" />
        </form>
    );
}

/* ------------------------------------------------------------------ Tarifs */

export function PricingTab({ api, onChanged }: { api: Api; onChanged: () => void }) {
    const [adding, setAdding] = useState(false);
    return (
        <div className="space-y-5">
            <p className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-xs text-blue-900">
                Plans indicatifs publiés par le fournisseur. L&apos;abonnement se fait directement auprès de lui
                {api.website && <> sur <a href={api.website} target="_blank" rel="noreferrer" className="font-semibold underline">son site</a></>}.
            </p>
            {api.plans.length === 0 && !adding ? (
                <EmptyState icon={<Sparkles className="size-6" />} title="Aucun plan publié">
                    {canEdit(api) ? "Présentez vos offres (gratuite, pro…) pour guider les développeurs." : `Tarification : ${api.pricing_label}.`}
                </EmptyState>
            ) : (
                <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Plans">
                    {api.plans.map((plan) => (
                        <li key={plan.id} className={`${card} flex flex-col p-5 ${plan.highlighted ? "border-blue-600 ring-1 ring-blue-600" : ""}`}>
                            {plan.highlighted && <span className="mb-2 self-start rounded-full bg-blue-700 px-2 py-0.5 text-[11px] font-semibold text-white">Recommandé</span>}
                            <h3 className="font-display text-base font-bold text-slate-900">{plan.name}</h3>
                            <p className="mt-1 font-display text-2xl font-bold text-slate-900">{plan.price}</p>
                            <dl className="mt-3 space-y-1 text-xs text-slate-600">
                                {plan.quota && <div><dt className="inline font-medium">Quota : </dt><dd className="inline">{plan.quota}</dd></div>}
                                {plan.rate_limit && <div><dt className="inline font-medium">Débit : </dt><dd className="inline">{plan.rate_limit}</dd></div>}
                            </dl>
                            <ul className="mt-3 flex-1 space-y-1.5 text-sm text-slate-700">
                                {plan.features?.map((f) => (
                                    <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />{f}</li>
                                ))}
                            </ul>
                            {canEdit(api) && (
                                <ConfirmButton onConfirm={() => void deletePlan(plan.id).then(onChanged)} confirmLabel="Confirmer"
                                    className="mt-4 inline-flex items-center gap-1.5 self-start rounded-lg px-2 py-1 text-xs text-rose-700 hover:bg-rose-50">
                                    <Trash2 className="size-3.5" aria-hidden="true" /> Retirer le plan
                                </ConfirmButton>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            {canEdit(api) && (adding ? (
                <PlanForm api={api} onCancel={() => setAdding(false)} onDone={() => { setAdding(false); onChanged(); }} />
            ) : api.plans.length < 4 && (
                <button type="button" onClick={() => setAdding(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700">
                    <Plus className="size-3.5" aria-hidden="true" /> Ajouter un plan
                </button>
            ))}
        </div>
    );
}

function PlanForm({ api, onCancel, onDone }: { api: Api; onCancel: () => void; onDone: () => void }) {
    const [form, setForm] = useState({ name: "", price: "", quota: "", rate_limit: "", features: "", highlighted: false });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);
    const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        try {
            await addPlan(api.slug, { ...form, name: form.name.trim(), price: form.price.trim(), features: linesOf(form.features) });
            onDone();
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
            setPending(false);
        }
    };
    return (
        <form onSubmit={(e) => void submit(e)} className={`${card} space-y-4 p-5`} aria-label="Nouveau plan">
            {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input id="plan-name" label="Nom du plan" value={form.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} required placeholder="Pro" />
                <Input id="plan-price" label="Prix" value={form.price} onChange={(e) => set({ price: e.target.value })} error={errors.price} required placeholder="25 $ / mois" />
                <Input id="plan-quota" label="Quota (facultatif)" value={form.quota} onChange={(e) => set({ quota: e.target.value })} placeholder="100 000 appels / mois" />
                <Input id="plan-rate" label="Débit (facultatif)" value={form.rate_limit} onChange={(e) => set({ rate_limit: e.target.value })} placeholder="50 req/s" />
            </div>
            <Textarea id="plan-features" label="Inclus (un par ligne)" value={form.features} onChange={(e) => set({ features: e.target.value })} />
            <label className="flex items-center gap-2 text-sm text-slate-700">
                <Checkbox checked={form.highlighted} onCheckedChange={(checked) => set({ highlighted: checked })} />
                Mettre ce plan en avant
            </label>
            <FormActions pending={pending} onCancel={onCancel} submitLabel="Ajouter le plan" />
        </form>
    );
}

/* ------------------------------------------------------------------ Versions */

export function ChangelogTab({ api, onChanged }: { api: Api; onChanged: () => void }) {
    const [adding, setAdding] = useState(false);
    return (
        <div className="space-y-5">
            {canEdit(api) && (adding ? (
                <VersionForm api={api} onCancel={() => setAdding(false)} onDone={() => { setAdding(false); onChanged(); }} />
            ) : (
                <button type="button" onClick={() => setAdding(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                    <Plus className="size-3.5" aria-hidden="true" /> Publier une version
                </button>
            ))}
            {api.versions.length === 0 ? (
                <EmptyState icon={<GitBranch className="size-6" />} title="Aucune version publiée">
                    La version courante est <span className="font-mono">{api.version}</span>.
                </EmptyState>
            ) : (
                <ol className="relative space-y-5 border-l-2 border-slate-200 pl-6" aria-label="Historique des versions">
                    {api.versions.map((v, index) => (
                        <li key={v.id} className="relative">
                            <span className={`absolute -left-[31px] top-1.5 size-3.5 rounded-full border-2 border-white ${index === 0 ? "bg-blue-600" : "bg-slate-300"}`} aria-hidden="true" />
                            <div className={`${card} p-5`}>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="font-mono text-base font-bold text-slate-900">
                                        {v.version}
                                        {index === 0 && <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-blue-700">Actuelle</span>}
                                    </h3>
                                    <span className="text-xs text-slate-500">{v.released_on && new Date(v.released_on).toLocaleDateString("fr-FR", { dateStyle: "long" })}</span>
                                </div>
                                <p className="mt-1.5 text-sm text-slate-700">{v.summary}</p>
                                <ChangeList title="Nouveautés" items={v.features} tone="text-emerald-700" />
                                <ChangeList title="Corrections" items={v.fixes} tone="text-blue-700" />
                                <ChangeList title="Changements incompatibles" items={v.breaking} tone="text-rose-700" />
                                {/* D'autres s'appuient sur ce qui a été annoncé : seul un brouillon se corrige. */}
                                {canEdit(api) && !api.published_at && (
                                    <ConfirmButton onConfirm={() => void deleteVersion(v.id).then(onChanged)} confirmLabel="Confirmer"
                                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-rose-700 hover:bg-rose-50">
                                        <Trash2 className="size-3.5" aria-hidden="true" /> Retirer
                                    </ConfirmButton>
                                )}
                            </div>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}

function ChangeList({ title, items, tone }: { title: string; items?: string[]; tone: string }) {
    if (!items?.length) return null;
    return (
        <div className="mt-3">
            <p className={`text-[11px] font-semibold uppercase tracking-wider ${tone}`}>{title}</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-700">{items.map((i) => <li key={i}>{i}</li>)}</ul>
        </div>
    );
}

function VersionForm({ api, onCancel, onDone }: { api: Api; onCancel: () => void; onDone: () => void }) {
    const [form, setForm] = useState({ version: "", summary: "", features: "", fixes: "", breaking: "" });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);
    const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setPending(true);
        try {
            await addVersion(api.slug, {
                version: form.version.trim(), summary: form.summary.trim(),
                features: linesOf(form.features), fixes: linesOf(form.fixes), breaking: linesOf(form.breaking),
            });
            onDone();
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
            setPending(false);
        }
    };
    return (
        <form onSubmit={(e) => void submit(e)} className={`${card} space-y-4 p-5`} aria-label="Nouvelle version">
            {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[10rem_1fr]">
                <Input id="v-version" label="Version" value={form.version} onChange={(e) => set({ version: e.target.value })} error={errors.version} required placeholder="v2.1.0" />
                <Input id="v-summary" label="Résumé" value={form.summary} onChange={(e) => set({ summary: e.target.value })} error={errors.summary} required placeholder="Support d'Orange Money" />
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Textarea id="v-features" label="Nouveautés (une par ligne)" value={form.features} onChange={(e) => set({ features: e.target.value })} />
                <Textarea id="v-fixes" label="Corrections" value={form.fixes} onChange={(e) => set({ fixes: e.target.value })} />
                <Textarea id="v-breaking" label="Changements incompatibles" value={form.breaking} onChange={(e) => set({ breaking: e.target.value })} />
            </div>
            <p className="text-xs text-slate-500">
                {api.published_at
                    ? "Elle devient la version courante. Les membres qui ont l'API en favori sont prévenus, et l'annonce paraît dans le fil si l'API est publique. Une version annoncée ne se modifie plus et ne se retire plus."
                    : "Elle devient la version courante. Tant que l'API est en brouillon, vous pouvez encore la retirer."}
            </p>
            <FormActions pending={pending} onCancel={onCancel} submitLabel="Publier la version" />
        </form>
    );
}
