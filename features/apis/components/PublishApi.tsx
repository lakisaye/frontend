"use client";

import { ArrowLeft, ArrowRight, Building2, Check, Globe, Lock, Rocket, Save, Trash2, User } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ConfirmButton } from "@/components/forms/ConfirmButton";
import { ErrorBanner, Input, Select, Textarea } from "@/components/forms/fields";
import { useSession } from "@/features/auth/components/SessionProvider";
import { myOrganizationsQuery } from "@/features/organizations/queries";
import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";
import { isAbortError } from "@/lib/api/query";

import {
    API_CATEGORIES, apiHref, AUTH_METHODS, DATA_FORMATS, linesOf, MAX_TECHNOLOGIES, PRICINGS, PROTOCOLS, TONES,
} from "../constants";
import { apiQuery } from "../queries";
import { createApi, deleteApi, updateApi } from "../services/apis-service";
import type { Api, ApiInput, ApiStatus } from "../types";
import { ApiMonogram, ApisShell, EmptyState } from "./shared";
import { PageHeaderCard } from "@/components/shared/Card";
import { Skeleton } from "@/components/ui/skeleton";

const STEPS = [
    { id: 1, label: "Informations générales", fields: ["name", "tagline", "description", "category", "technologies"] },
    { id: 2, label: "Configuration technique", fields: ["protocol", "auth_method", "data_format", "base_url", "sandbox_url", "version", "openapi_url"] },
    { id: 3, label: "Documentation", fields: ["features", "use_cases", "getting_started"] },
    { id: 4, label: "Accès et visibilité", fields: ["organization", "visibility", "pricing", "website", "terms"] },
    { id: 5, label: "Publication", fields: ["status"] },
] as const;

interface Form {
    name: string; tagline: string; description: string; category: ApiInput["category"]; tone: NonNullable<ApiInput["tone"]>;
    protocol: NonNullable<ApiInput["protocol"]>; auth_method: NonNullable<ApiInput["auth_method"]>;
    data_format: NonNullable<ApiInput["data_format"]>; base_url: string; sandbox_url: string; version: string; openapi_url: string;
    features: string; use_cases: string; getting_started: string;
    organization: string; visibility: NonNullable<ApiInput["visibility"]>; pricing: NonNullable<ApiInput["pricing"]>;
    website: string; terms: string;
}

const BLANK: Form = {
    name: "", tagline: "", description: "", category: "payment", tone: "blue", protocol: "rest", auth_method: "api_key",
    data_format: "json", base_url: "https://", sandbox_url: "", version: "v1.0.0", openapi_url: "", features: "", use_cases: "",
    getting_started: "", organization: "", visibility: "public", pricing: "freemium", website: "", terms: "",
};

const fromApi = (api: Api): Form => ({
    name: api.name, tagline: api.tagline, description: api.description, category: api.category, tone: api.tone,
    protocol: api.protocol, auth_method: api.auth_method, data_format: api.data_format, base_url: api.base_url,
    sandbox_url: api.sandbox_url,
    version: api.version, openapi_url: api.openapi_url, features: api.features.join("\n"), use_cases: api.use_cases.join("\n"),
    getting_started: api.getting_started, organization: api.organization_slug ?? "", visibility: api.visibility,
    pricing: api.pricing, website: api.website, terms: api.terms,
});

/** Publication (et modification avec ?edit=slug) d'une API, en 5 étapes comme la maquette. */
export function PublishApi() {
    const router = useRouter();
    const editSlug = useSearchParams().get("edit");
    const { user } = useSession();
    const [existing, setExisting] = useState<Api | null>(null);
    const [loadState, setLoadState] = useState<"idle" | "loading" | "forbidden" | "error">(editSlug ? "loading" : "idle");
    const [form, setForm] = useState<Form>(BLANK);
    const [technologies, setTechnologies] = useState<SelectedTechnology[]>([]);
    const queryClient = useQueryClient();
    // Organisations pour lesquelles je peux publier (cache partagé avec « Mes organisations »).
    const orgs = (useQuery(myOrganizationsQuery()).data?.memberships ?? [])
        .filter((m) => m.can_manage).map((m) => ({ slug: m.organization.slug, name: m.organization.name }));
    const [step, setStep] = useState(1);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pending, setPending] = useState(false);

    useEffect(() => {
        if (!editSlug) return;
        let active = true;
        // Lecture via le cache : instantané en venant de la fiche de l'API.
        queryClient.fetchQuery(apiQuery(editSlug))
            .then((api) => {
                if (!active) return;
                if (!api.can_manage) { setLoadState("forbidden"); return; }
                setExisting(api);
                setForm(fromApi(api));
                setTechnologies(api.technologies);
                setLoadState("idle");
            })
            .catch((err) => { if (active && !isAbortError(err)) setLoadState("error"); });
        return () => { active = false; };
    }, [editSlug, queryClient]);

    const set = (patch: Partial<Form>) => setForm((f) => ({ ...f, ...patch }));
    const stepOf = (field: string) => STEPS.find((s) => (s.fields as readonly string[]).includes(field))?.id;

    const submit = async (status: ApiStatus) => {
        setPending(true);
        setErrors({});
        const data: ApiInput = {
            name: form.name.trim(), tagline: form.tagline.trim(), description: form.description.trim(), category: form.category,
            tone: form.tone, protocol: form.protocol, auth_method: form.auth_method, data_format: form.data_format,
            base_url: form.base_url.trim(), sandbox_url: form.sandbox_url.trim(), version: form.version.trim(), openapi_url: form.openapi_url.trim(),
            features: linesOf(form.features), use_cases: linesOf(form.use_cases), getting_started: form.getting_started.trim(),
            visibility: form.visibility, pricing: form.pricing, website: form.website.trim(), terms: form.terms.trim(),
            technologies: technologies.map((t) => t.id), status,
            ...(existing ? {} : form.organization ? { organization: form.organization } : {}),
        };
        try {
            const saved = existing ? await updateApi(existing.slug, data) : await createApi(data);
            router.push(apiHref(saved.slug));
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
            const first = Object.keys(fields).map(stepOf).find(Boolean);
            if (first) setStep(first);
            setPending(false);
        }
    };

    const remove = async () => {
        if (!existing) return;
        setPending(true);
        try {
            await deleteApi(existing.slug);
            router.push("/explore/my-apis");
        } catch (err) {
            setErrors({ detail: getErrorMessage(err) });
            setPending(false);
        }
    };

    if (loadState !== "idle") {
        return (
            <ApisShell active="publish">
                {loadState === "loading" ? <Skeleton className="h-48 rounded-xl" /> : (
                    <EmptyState icon={<Lock className="size-6" />} title={loadState === "forbidden" ? "Modification réservée aux gestionnaires" : "API introuvable"}>
                        <Link href="/explore/my-apis" className="font-semibold text-blue-700 hover:underline">Retour à mes API</Link>
                    </EmptyState>
                )}
            </ApisShell>
        );
    }

    const canNext = step === 1 ? form.name.trim().length >= 2 && form.tagline.trim() && form.description.trim()
        : step === 2 ? /^https?:\/\/.+/.test(form.base_url.trim()) : true;

    return (
        <ApisShell active="publish">
            <PageHeaderCard title={existing ? `Modifier : ${existing.name}` : "Publier une API"}
                description={<>
                    Présentez, documentez et partagez votre API avec la communauté en 5 étapes.
                    {!existing && " Vous ajouterez ensuite endpoints, plans et versions depuis sa fiche."}
                </>}
                actions={existing && (
                    <Link href={apiHref(existing.slug)} className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                        Annuler la modification
                    </Link>
                )}>
            <nav aria-label="Étapes de publication" className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {STEPS.map((item) => {
                    const current = step === item.id;
                    const done = step > item.id;
                    const invalid = item.fields.some((f) => errors[f]);
                    return (
                        <button key={item.id} type="button" onClick={() => setStep(item.id)} aria-current={current ? "step" : undefined}
                            className={`flex min-h-11 items-center justify-center gap-2.5 rounded-xl border px-2 py-2.5 text-left transition-colors sm:min-h-0 sm:justify-start sm:px-3.5 ${invalid ? "border-rose-300 bg-rose-50 text-rose-800" : current ? "border-blue-600 bg-blue-50 text-blue-800" : done ? "border-emerald-200 bg-emerald-50/70 text-emerald-800" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
                            <span className={`flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${current ? "bg-blue-700 text-white" : done ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                                {done ? <Check className="size-3.5" aria-hidden="true" /> : item.id}
                            </span>
                            <span className="truncate text-xs font-semibold max-sm:sr-only">{item.label}</span>
                        </button>
                    );
                })}
            </nav>
            {/* Mobile : les pastilles n'affichent que le numéro, l'intitulé de l'étape courante est rappelé ici. */}
            <p className="mt-2 text-xs font-semibold text-slate-700 sm:hidden" aria-hidden="true">
                Étape {step} sur {STEPS.length} · {STEPS.find((item) => item.id === step)?.label}
            </p>
            </PageHeaderCard>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-5 surface p-6 lg:col-span-8">
                    {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}

                    {step === 1 && (
                        <>
                            <Input id="api-name" label="Nom de l'API" value={form.name} onChange={(e) => set({ name: e.target.value })} error={errors.name} required maxLength={80} placeholder="Kongo Pay" />
                            <Input id="api-tagline" label="Accroche" value={form.tagline} onChange={(e) => set({ tagline: e.target.value })} error={errors.tagline} required maxLength={160} placeholder="Paiements Mobile Money unifiés pour la RDC" />
                            <Textarea id="api-description" label="Description" value={form.description} onChange={(e) => set({ description: e.target.value })} error={errors.description} required />
                            <Select id="api-category" label="Catégorie" value={form.category} onValueChange={(v) => set({ category: v as Form["category"] })} error={errors.category}>
                                {API_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                            </Select>
                            <TechnologyPicker value={technologies} onChange={setTechnologies} max={MAX_TECHNOLOGIES} label="Technologies (SDK, langages, frameworks)" error={errors.technologies} />
                            <fieldset>
                                <legend className="mb-2 text-sm font-medium text-slate-800">Couleur du monogramme</legend>
                                <div className="flex gap-2">
                                    {TONES.map((t) => (
                                        <button key={t.id} type="button" onClick={() => set({ tone: t.id })} aria-pressed={form.tone === t.id} aria-label={t.label}
                                            className={`size-8 rounded-full ${t.swatch} ${form.tone === t.id ? "ring-2 ring-blue-600 ring-offset-2" : ""}`} />
                                    ))}
                                </div>
                            </fieldset>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <Select id="api-protocol" label="Protocole" value={form.protocol} onValueChange={(v) => set({ protocol: v as Form["protocol"] })}>
                                    {PROTOCOLS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                                </Select>
                                <Select id="api-auth" label="Authentification" value={form.auth_method} onValueChange={(v) => set({ auth_method: v as Form["auth_method"] })}>
                                    {AUTH_METHODS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                                </Select>
                                <Select id="api-format" label="Format" value={form.data_format} onValueChange={(v) => set({ data_format: v as Form["data_format"] })}>
                                    {DATA_FORMATS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                                </Select>
                            </div>
                            <Input id="api-base-url" label="URL de base" type="url" value={form.base_url} onChange={(e) => set({ base_url: e.target.value })} error={errors.base_url} required placeholder="https://api.exemple.cd/v1" />
                            <Input id="api-sandbox-url" label="URL du bac à sable (facultatif)" type="url" value={form.sandbox_url} onChange={(e) => set({ sandbox_url: e.target.value })} error={errors.sandbox_url} placeholder="https://sandbox.exemple.cd/v1"
                                hint="Données de test : le Playground l'appelle par défaut. Il n'appelle que des adresses HTTPS." />
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Input id="api-version" label="Version courante" value={form.version} onChange={(e) => set({ version: e.target.value })} error={errors.version} placeholder="v1.0.0" />
                                <Input id="api-openapi" label="Spécification OpenAPI (facultatif)" type="url" value={form.openapi_url} onChange={(e) => set({ openapi_url: e.target.value })} error={errors.openapi_url} placeholder="https://…/openapi.json" />
                            </div>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <Textarea id="api-features" label="Fonctionnalités (une par ligne)" value={form.features} onChange={(e) => set({ features: e.target.value })} error={errors.features} placeholder={"Paiement en un appel\nWebhooks signés\nSandbox gratuite"} />
                            <Textarea id="api-use-cases" label="Cas d'usage (un par ligne)" value={form.use_cases} onChange={(e) => set({ use_cases: e.target.value })} error={errors.use_cases} />
                            <Textarea id="api-start" label="Démarrage rapide" value={form.getting_started} onChange={(e) => set({ getting_started: e.target.value })} error={errors.getting_started}
                                hint="Comment obtenir une clé et faire un premier appel." />
                        </>
                    )}

                    {step === 4 && (
                        <>
                            <fieldset disabled={Boolean(existing)}>
                                <legend className="mb-2 text-sm font-medium text-slate-800">Publier au nom de</legend>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <PublisherChoice on={!form.organization} onClick={() => set({ organization: "" })} icon={<User className="size-4" />}
                                        title={user?.username ? `@${user.username}` : "Moi"} hint="En mon nom" />
                                    {orgs.map((o) => (
                                        <PublisherChoice key={o.slug} on={form.organization === o.slug} onClick={() => set({ organization: o.slug })}
                                            icon={<Building2 className="size-4" />} title={o.name} hint="Organisation que je gère" />
                                    ))}
                                </div>
                                {errors.organization && <p className="mt-1 text-xs text-red-600">{errors.organization}</p>}
                                {existing && <p className="mt-1 text-xs text-slate-500">L&apos;éditeur ne change pas après la publication.</p>}
                            </fieldset>
                            <fieldset>
                                <legend className="mb-2 text-sm font-medium text-slate-800">Visibilité</legend>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <PublisherChoice on={form.visibility === "public"} onClick={() => set({ visibility: "public" })} icon={<Globe className="size-4" />}
                                        title="Publique" hint="Visible de tous, annoncée dans le fil" />
                                    <PublisherChoice on={form.visibility === "private"} onClick={() => set({ visibility: "private" })} icon={<Lock className="size-4" />}
                                        title="Privée" hint={form.organization ? "Réservée aux membres de l'organisation" : "Visible de vous seul"} />
                                </div>
                                {errors.visibility && <p className="mt-1 text-xs text-red-600">{errors.visibility}</p>}
                            </fieldset>
                            <Select id="api-pricing" label="Tarification" value={form.pricing} onValueChange={(v) => set({ pricing: v as Form["pricing"] })}>
                                {PRICINGS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                            </Select>
                            <Input id="api-website" label="Site du fournisseur (facultatif)" type="url" value={form.website} onChange={(e) => set({ website: e.target.value })} error={errors.website} />
                            <Textarea id="api-terms" label="Conditions d'utilisation (facultatif)" value={form.terms} onChange={(e) => set({ terms: e.target.value })} error={errors.terms} />
                        </>
                    )}

                    {step === 5 && (
                        <div className="space-y-4 text-sm text-slate-700">
                            <p>
                                {existing?.status === "active"
                                    ? "Enregistrez vos modifications : elles sont visibles immédiatement."
                                    : "Publiez l'API pour l'ajouter au catalogue. Une API publique est annoncée dans le fil, et les abonnés de l'organisation sont notifiés. Vous pouvez aussi l'enregistrer en brouillon."}
                            </p>
                            <ul className="space-y-1.5 text-xs">
                                <Checklist ok={form.name.trim().length >= 2 && Boolean(form.tagline.trim() && form.description.trim())} label="Nom, accroche et description" />
                                <Checklist ok={/^https?:\/\/.+/.test(form.base_url.trim())} label="URL de base valide" />
                                <Checklist ok={linesOf(form.features).length > 0} label="Au moins une fonctionnalité (recommandé)" />
                                <Checklist ok={Boolean(form.getting_started.trim())} label="Démarrage rapide (recommandé)" />
                            </ul>
                            {existing && (
                                <div className="border-t border-slate-100 pt-4">
                                    <ConfirmButton onConfirm={() => void remove()} pending={pending} confirmLabel="Supprimer définitivement ?"
                                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50">
                                        <Trash2 className="size-3.5" aria-hidden="true" /> Supprimer l&apos;API
                                    </ConfirmButton>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <button type="button" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40">
                            <ArrowLeft className="size-4" aria-hidden="true" /> Précédent
                        </button>
                        {step < 5 ? (
                            <button type="button" onClick={() => setStep((s) => s + 1)} disabled={!canNext}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                                Suivant <ArrowRight className="size-4" aria-hidden="true" />
                            </button>
                        ) : (
                            <div className="flex gap-2">
                                {existing?.status !== "active" && (
                                    <button type="button" onClick={() => void submit(existing?.status === "archived" ? "archived" : "draft")} disabled={pending}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                        <Save className="size-4" aria-hidden="true" /> Enregistrer le brouillon
                                    </button>
                                )}
                                {existing?.status === "active" && (
                                    <button type="button" onClick={() => void submit("archived")} disabled={pending}
                                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                                        Archiver
                                    </button>
                                )}
                                <button type="button" onClick={() => void submit("active")} disabled={pending}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
                                    <Rocket className="size-4" aria-hidden="true" /> {existing?.status === "active" ? "Enregistrer" : "Publier l'API"}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <aside className="lg:col-span-4">
                    <div className="sticky top-20 surface p-5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Aperçu de la carte</p>
                        <div className="mt-3 flex items-start gap-3">
                            <ApiMonogram name={form.name || "API"} tone={form.tone} />
                            <div className="min-w-0">
                                <p className="truncate font-display font-semibold text-slate-900">{form.name || "Nom de l'API"}</p>
                                <p className="text-xs text-slate-500">
                                    {form.organization ? orgs.find((o) => o.slug === form.organization)?.name : user?.username ?? "Vous"}
                                    {" · "}{API_CATEGORIES.find((c) => c.id === form.category)?.label}
                                </p>
                            </div>
                        </div>
                        <p className="mt-3 line-clamp-2 text-sm text-slate-600">{form.tagline || "Votre accroche apparaîtra ici."}</p>
                        <p className="mt-3 text-xs text-slate-500">
                            <span className="font-mono font-semibold text-slate-700">{PROTOCOLS.find((p) => p.id === form.protocol)?.label}</span>
                            {" · "}{PRICINGS.find((p) => p.id === form.pricing)?.label}{" · "}<span className="font-mono">{form.version}</span>
                        </p>
                    </div>
                </aside>
            </div>
        </ApisShell>
    );
}

function PublisherChoice({ on, onClick, icon, title, hint }: { on: boolean; onClick: () => void; icon: React.ReactNode; title: string; hint: string }) {
    return (
        <button type="button" onClick={onClick} aria-pressed={on}
            className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${on ? "border-blue-600 bg-blue-50" : "border-slate-200 hover:bg-slate-50"}`}>
            <span className={`mt-0.5 ${on ? "text-blue-700" : "text-slate-400"}`}>{icon}</span>
            <span>
                <span className="block text-sm font-semibold text-slate-900">{title}</span>
                <span className="text-xs text-slate-500">{hint}</span>
            </span>
        </button>
    );
}

function Checklist({ ok, label }: { ok: boolean; label: string }) {
    return (
        <li className={`flex items-center gap-2 ${ok ? "text-emerald-700" : "text-slate-500"}`}>
            <span className={`inline-flex size-4 items-center justify-center rounded-full ${ok ? "bg-emerald-600 text-white" : "border border-slate-300"}`}>
                {ok && <Check className="size-3" aria-hidden="true" />}
            </span>
            {label}
        </li>
    );
}
