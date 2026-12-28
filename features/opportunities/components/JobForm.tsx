"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, ArrowRight, Building2, CheckCircle2, Eye, Lock, Plus, Save, Trash2 } from "lucide-react";

import { OpportunitiesShell } from "@/components/opportunities/OpportunitiesShell";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { Checkbox } from "@/components/ui/checkbox";
import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import {
    CONTRACT_TYPES, CURRENCIES, DOMAINS, EXPERIENCE_LEVELS, LIST_LIMITS, SALARY_PERIODS, WORK_MODES, WORKING_TIMES,
    formatDate, formatSalary,
} from "../constants";
import { jobKeys, jobQuery, publishableOrganizationsQuery } from "../queries";
import { createJob, updateJob } from "../services/jobs-service";
import type { Job, JobInput, JobStatus } from "../types";

const STEPS = [
    { label: "Informations générales", fields: ["organization", "title", "department", "domain", "positions_count", "location"] },
    { label: "Conditions contractuelles", fields: ["contract_type", "work_mode", "working_time", "contract_duration", "start_date", "salary_min", "salary_max", "currency", "salary_period", "salary_negotiable", "benefits", "deadline"] },
    { label: "Description du poste", fields: ["summary", "description", "responsibilities", "objectives", "daily_tasks"] },
    { label: "Profil recherché", fields: ["experience_level", "education", "sought_profile", "technologies", "required_skills", "optional_skills", "languages", "certifications"] },
    { label: "Candidature", fields: ["require_cv", "require_cover_letter", "require_portfolio", "other_documents", "questions"] },
    { label: "Publication", fields: ["status"] },
] as const;

type Draft = Omit<JobInput, "technologies" | "salary_min" | "salary_max" | "positions_count"> & {
    salary_min: string;
    salary_max: string;
    positions_count: string;
    lists: Record<"responsibilities" | "objectives" | "daily_tasks" | "benefits" | "languages" | "certifications" | "other_documents", string>;
    skills: Record<"required_skills" | "optional_skills", string>;
};

const lines = (text: string) => text.split("\n").map((s) => s.trim()).filter(Boolean);
const commas = (text: string) => text.split(",").map((s) => s.trim()).filter(Boolean);

function emptyDraft(organization: string): Draft {
    return {
        organization, title: "", department: "", domain: "software", positions_count: "1", location: "",
        contract_type: "cdi", work_mode: "hybrid", working_time: "full_time", contract_duration: "", start_date: null,
        salary_min: "", salary_max: "", currency: "XAF", salary_period: "month", salary_negotiable: false,
        summary: "", description: "", experience_level: "any", education: "", sought_profile: "",
        require_cv: true, require_cover_letter: false, require_portfolio: false, questions: [], deadline: null,
        status: "published",
        lists: { responsibilities: "", objectives: "", daily_tasks: "", benefits: "", languages: "", certifications: "", other_documents: "" },
        skills: { required_skills: "", optional_skills: "" },
    };
}

function draftOf(job: Job): Draft {
    return {
        organization: job.organization.slug, title: job.title, department: job.department, domain: job.domain,
        positions_count: String(job.positions_count), location: job.location, contract_type: job.contract_type,
        work_mode: job.work_mode, working_time: job.working_time, contract_duration: job.contract_duration,
        start_date: job.start_date, salary_min: job.salary_min?.toString() ?? "", salary_max: job.salary_max?.toString() ?? "",
        currency: job.currency, salary_period: job.salary_period, salary_negotiable: job.salary_negotiable,
        summary: job.summary, description: job.description, experience_level: job.experience_level,
        education: job.education, sought_profile: job.sought_profile, require_cv: job.require_cv,
        require_cover_letter: job.require_cover_letter, require_portfolio: job.require_portfolio,
        questions: job.questions, deadline: job.deadline, status: job.status,
        lists: {
            responsibilities: job.responsibilities.join("\n"), objectives: job.objectives.join("\n"),
            daily_tasks: job.daily_tasks.join("\n"), benefits: job.benefits.join("\n"), languages: job.languages.join("\n"),
            certifications: job.certifications.join("\n"), other_documents: job.other_documents.join("\n"),
        },
        skills: { required_skills: job.required_skills.join(", "), optional_skills: job.optional_skills.join(", ") },
    };
}

/** Données envoyées au serveur (`status` : brouillon ou publication ; absent, il ne change pas). */
function toInput(draft: Draft, technologies: SelectedTechnology[], status: JobStatus | undefined, editing: boolean): Partial<JobInput> {
    const { lists, skills, salary_min, salary_max, positions_count, organization, ...rest } = draft;
    const number = (value: string) => (value.trim() ? Number(value.replace(/\s/g, "")) : null);
    return {
        ...rest, ...(editing ? {} : { organization }),
        positions_count: number(positions_count) ?? 1,
        salary_min: number(salary_min), salary_max: number(salary_max),
        start_date: draft.start_date || null, deadline: draft.deadline || null,
        technologies: technologies.map((t) => t.id),
        responsibilities: lines(lists.responsibilities), objectives: lines(lists.objectives),
        daily_tasks: lines(lists.daily_tasks), benefits: lines(lists.benefits), languages: lines(lists.languages),
        certifications: lines(lists.certifications), other_documents: lines(lists.other_documents),
        required_skills: commas(skills.required_skills), optional_skills: commas(skills.optional_skills),
        status,
    };
}

/** Vérifications de l'étape avant de passer à la suivante (le serveur revérifie tout). */
function checkStep(step: number, draft: Draft): Record<string, string> {
    const errors: Record<string, string> = {};
    if (step === 0) {
        if (!draft.organization) errors.organization = "Choisissez l’organisation qui recrute.";
        if (draft.title.trim().length < 3) errors.title = "Au moins 3 caractères.";
        if (draft.location.trim().length < 2) errors.location = "Indiquez une ville (ou « Télétravail »).";
    }
    if (step === 1) {
        const min = Number(draft.salary_min || 0), max = Number(draft.salary_max || 0);
        if (min && max && min > max) errors.salary_max = "Le maximum doit être supérieur ou égal au minimum.";
        if (draft.deadline && draft.deadline < new Date().toISOString().slice(0, 10)) errors.deadline = "La date limite est passée.";
    }
    if (step === 2) {
        if (draft.summary.trim().length < 10) errors.summary = "Au moins 10 caractères.";
        if (draft.description.trim().length < 30) errors.description = "Au moins 30 caractères.";
    }
    for (const [field, limit] of Object.entries(LIST_LIMITS)) {
        const items = field in draft.lists ? lines(draft.lists[field as keyof Draft["lists"]])
            : field in draft.skills ? commas(draft.skills[field as keyof Draft["skills"]]) : null;
        if (items && items.length > limit && STEPS[step].fields.includes(field as never)) errors[field] = `${limit} éléments au maximum.`;
    }
    return errors;
}

const input = "mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none aria-invalid:border-red-400";

function Field({ label, error, hint, children, wide = false, locked = false }: { label: string; error?: string; hint?: string; children: ReactNode; wide?: boolean; locked?: boolean }) {
    return (
        <fieldset disabled={locked} className={`min-w-0 disabled:opacity-60 ${wide ? "sm:col-span-2" : ""}`}>
            <label className="block text-xs font-semibold text-slate-700">
                {label}
                {children}
                {error ? <span className="mt-1 block text-xs font-normal text-red-600">{error}</span>
                    : hint ? <span className="mt-1 block text-[11px] font-normal text-slate-500">{hint}</span> : null}
            </label>
        </fieldset>
    );
}

/** Publier (/opportunites/emplois/nouvelle) ou modifier (/…/[id]/modifier) une offre d'emploi. */
export function JobForm({ id }: { id?: string }) {
    const editing = Boolean(id);
    const existing = useQuery({ ...jobQuery(id ?? ""), enabled: editing });
    const organizations = useQuery(publishableOrganizationsQuery());

    if ((editing && existing.isLoading) || organizations.isLoading) {
        return <OpportunitiesShell activeSection="jobs"><div className="mx-auto h-96 max-w-4xl skeleton rounded-xl" aria-busy="true" /></OpportunitiesShell>;
    }
    const failure = (editing && existing.error) || organizations.error;
    if (failure || (editing && existing.data && !existing.data.can_manage)) {
        return (
            <OpportunitiesShell activeSection="jobs">
                <div className="surface mx-auto max-w-xl p-8 text-center">
                    <p className="font-display text-lg font-bold text-slate-900">Modification impossible</p>
                    <p className="mt-1 text-sm text-slate-600">{failure ? getErrorMessage(failure) : "Seuls les gestionnaires de l’organisation peuvent modifier cette offre."}</p>
                    <Link href="/opportunites/emplois" className="mt-4 inline-flex text-xs font-semibold text-blue-700 hover:underline">Retour aux offres</Link>
                </div>
            </OpportunitiesShell>
        );
    }
    if (!editing && (organizations.data ?? []).length === 0) {
        return (
            <OpportunitiesShell activeSection="jobs">
                <div className="surface mx-auto max-w-xl p-8 text-center">
                    <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Building2 className="size-6" /></span>
                    <p className="mt-3 font-display text-lg font-bold text-slate-900">Publier au nom d’une organisation</p>
                    <p className="mt-1 text-sm text-slate-600">
                        Les offres d’emploi sont publiées par une organisation, par ses propriétaires ou administrateurs.
                        Créez la page de votre entreprise, ou demandez à son administrateur de vous donner ce rôle.
                    </p>
                    <div className="mt-5 flex justify-center gap-2">
                        <Link href="/organizations/new" className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">Créer une organisation</Link>
                        <Link href="/opportunites/emplois" className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Retour aux offres</Link>
                    </div>
                </div>
            </OpportunitiesShell>
        );
    }
    return (
        <JobWizard key={existing.data?.updated_at ?? "new"} job={existing.data}
            organizations={organizations.data ?? []} />
    );
}

function JobWizard({ job, organizations }: { job?: Job; organizations: { name: string; slug: string }[] }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const editing = Boolean(job);
    const [draft, setDraft] = useState<Draft>(() => (job ? draftOf(job) : emptyDraft(organizations.length === 1 ? organizations[0].slug : "")));
    const [technologies, setTechnologies] = useState<SelectedTechnology[]>(() => job?.technologies ?? []);
    const [step, setStep] = useState(0);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [question, setQuestion] = useState("");
    const [saving, setSaving] = useState<JobStatus | null>(null);

    // Conditions auxquelles des candidats ont déjà répondu (le serveur les refuse aussi).
    const locked = (field: string) => job?.locked_fields.includes(field) ?? false;
    // Date de l'offre affichée : une modification croisée est refusée, jamais écrasée.
    const version = job?.updated_at;

    const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
    const setList = (key: keyof Draft["lists"], value: string) => setDraft((d) => ({ ...d, lists: { ...d.lists, [key]: value } }));
    const setSkills = (key: keyof Draft["skills"], value: string) => setDraft((d) => ({ ...d, skills: { ...d.skills, [key]: value } }));
    const progress = Math.round(((step + 1) / STEPS.length) * 100);

    const next = () => {
        const found = checkStep(step, draft);
        setErrors(found);
        if (Object.keys(found).length === 0) setStep((s) => Math.min(STEPS.length - 1, s + 1));
    };

    const submit = async (status: JobStatus) => {
        // Brouillon : seule la première étape est exigée ; publication : toutes.
        for (let s = 0; s < (status === "draft" ? 1 : STEPS.length - 1); s++) {
            const found = checkStep(s, draft);
            if (Object.keys(found).length) { setErrors(found); setStep(s); return; }
        }
        setSaving(status);
        setFormError(null);
        try {
            const data = toInput(draft, technologies, job && job.status !== "draft" ? undefined : status, editing);
            const saved = job ? await updateJob(job.id, { ...data, version }) : await createJob(data as JobInput);
            queryClient.setQueryData(jobKeys.detail(saved.id), saved);
            void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
            router.push(`/opportunites/emplois/${saved.id}`);
        } catch (err) {
            setSaving(null);
            const body = isApiError(err) && err.status === 400 ? (err.data as Record<string, string[] | string>) : null;
            if (body && typeof body === "object") {
                const fieldErrors: Record<string, string> = {};
                for (const [key, value] of Object.entries(body)) fieldErrors[key] = Array.isArray(value) ? String(value[0]) : String(value);
                setErrors(fieldErrors);
                const first = STEPS.findIndex((s) => s.fields.some((f) => f in fieldErrors));
                if (first >= 0) setStep(first);
                else setFormError(Object.values(fieldErrors)[0] ?? getErrorMessage(err));
            } else {
                setFormError(getErrorMessage(err));
            }
        }
    };

    const today = new Date().toISOString().slice(0, 10);
    const preview = { ...draft, salary_min: Number(draft.salary_min) || null, salary_max: Number(draft.salary_max) || null };
    const label = <T extends string>(list: { value: T; label: string }[], value: T) => list.find((i) => i.value === value)?.label ?? value;

    return (
        <OpportunitiesShell activeSection="jobs">
            <div className="mx-auto max-w-4xl space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <Link href={job ? `/opportunites/emplois/${job.id}` : "/opportunites/emplois"}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700">
                            <ArrowLeft className="size-3.5" aria-hidden="true" /> {job ? "Retour à l’offre" : "Retour aux offres d’emploi"}
                        </Link>
                        <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
                            {job ? "Modifier l’offre d’emploi" : "Publier une offre d’emploi"}
                        </h1>
                    </div>
                    {(!job || job.status === "draft") && (
                        <button type="button" onClick={() => submit("draft")} disabled={saving !== null}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 disabled:opacity-60">
                            <Save className="size-3.5" aria-hidden="true" /> {saving === "draft" ? "Enregistrement…" : "Enregistrer en brouillon"}
                        </button>
                    )}
                </div>

                <section className="surface p-5">
                    <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900">Étape {step + 1} sur {STEPS.length} : {STEPS[step].label}</span>
                        <span className="font-mono font-semibold text-blue-700 tabular-nums">{progress}%</span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-blue-700 transition-all duration-200" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="no-scrollbar mt-3 grid grid-cols-2 gap-2 sm:grid-cols-6 max-sm:flex max-sm:overflow-x-auto max-sm:*:min-h-9 max-sm:*:shrink-0">
                        {STEPS.map((s, idx) => (
                            <button key={s.label} type="button" disabled={idx > step} onClick={() => setStep(idx)}
                                aria-current={idx === step ? "step" : undefined}
                                className={`truncate rounded-lg px-2 py-1 text-left text-[11px] font-medium ${idx === step
                                    ? "bg-blue-50 font-semibold text-blue-700" : idx < step ? "text-emerald-700 hover:bg-slate-50" : "cursor-not-allowed text-slate-400"}`}>
                                {idx + 1}. {s.label}
                            </button>
                        ))}
                    </div>
                </section>

                <section className="surface p-6">
                    {formError && (
                        <div role="alert" className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                            <AlertCircle className="size-4 shrink-0" /> {formError}
                        </div>
                    )}

                    {job && job.locked_fields.length > 0 && (step === 0 || step === 1 || step === 4) && (
                        <p className="mb-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                            Des candidats ont répondu à ces conditions : les champs grisés ne changent plus. Pour les changer, clôturez
                            l’offre et publiez-en une nouvelle.
                        </p>
                    )}

                    {step === 0 && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">1. Informations générales</h2>
                            <Field label="Organisation qui recrute *" error={errors.organization} wide
                                hint={editing ? "L’organisation d’une offre ne change pas." : "Organisations dont vous êtes propriétaire ou administrateur."}>
                                <OptionSelect value={draft.organization} disabled={editing} onValueChange={(v) => set("organization", v)}
                                    aria-invalid={Boolean(errors.organization)} className={`${input} bg-white disabled:bg-slate-50`}>
                                    {!draft.organization && <option value="">Choisir…</option>}
                                    {(editing && job ? [{ name: job.organization.name, slug: job.organization.slug }] : organizations).map((o) => (
                                        <option key={o.slug} value={o.slug}>{o.name}</option>
                                    ))}
                                </OptionSelect>
                            </Field>
                            <Field label="Intitulé du poste *" error={errors.title} locked={locked("title")} wide>
                                <input value={draft.title} onChange={(e) => set("title", e.target.value)} maxLength={120}
                                    placeholder="Ex : Développeuse backend Django" aria-invalid={Boolean(errors.title)} className={input} />
                            </Field>
                            <Field label="Service / département" error={errors.department}>
                                <input value={draft.department} onChange={(e) => set("department", e.target.value)} maxLength={80}
                                    placeholder="Ex : Ingénierie & Produit" className={input} />
                            </Field>
                            <Field label="Domaine *" error={errors.domain}>
                                <OptionSelect value={draft.domain} onValueChange={(v) => set("domain", v as Draft["domain"])} className={`${input} bg-white`}>
                                    {DOMAINS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                                </OptionSelect>
                            </Field>
                            <Field label="Lieu *" error={errors.location} locked={locked("location")} hint="Ville et pays, ou « Télétravail ».">
                                <input value={draft.location} onChange={(e) => set("location", e.target.value)} maxLength={100}
                                    placeholder="Ex : Kinshasa, RDC" aria-invalid={Boolean(errors.location)} className={input} />
                            </Field>
                            <Field label="Nombre de postes" error={errors.positions_count}>
                                <input type="number" min={1} max={50} value={draft.positions_count} onChange={(e) => set("positions_count", e.target.value)} className={input} />
                            </Field>
                        </div>
                    )}

                    {step === 1 && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">2. Conditions contractuelles</h2>
                            <Field label="Type de contrat *" error={errors.contract_type} locked={locked("contract_type")}>
                                <OptionSelect value={draft.contract_type} onValueChange={(v) => set("contract_type", v as Draft["contract_type"])} className={`${input} bg-white`}>
                                    {CONTRACT_TYPES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                                </OptionSelect>
                            </Field>
                            <Field label="Mode de travail *" error={errors.work_mode} locked={locked("work_mode")}>
                                <OptionSelect value={draft.work_mode} onValueChange={(v) => set("work_mode", v as Draft["work_mode"])} className={`${input} bg-white`}>
                                    {WORK_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                                </OptionSelect>
                            </Field>
                            <Field label="Temps de travail" error={errors.working_time} locked={locked("working_time")}>
                                <OptionSelect value={draft.working_time} onValueChange={(v) => set("working_time", v as Draft["working_time"])} className={`${input} bg-white`}>
                                    {WORKING_TIMES.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
                                </OptionSelect>
                            </Field>
                            <Field label="Durée du contrat" error={errors.contract_duration} locked={locked("contract_duration")} hint="Pour un CDD, un stage ou une mission.">
                                <input value={draft.contract_duration} onChange={(e) => set("contract_duration", e.target.value)} maxLength={60} placeholder="Ex : 6 mois" className={input} />
                            </Field>
                            <Field label="Prise de fonction" error={errors.start_date} hint="Vide : dès que possible.">
                                <input type="date" value={draft.start_date ?? ""} onChange={(e) => set("start_date", e.target.value || null)} className={input} />
                            </Field>
                            <Field label="Date limite de candidature" error={errors.deadline} hint="L’offre se clôture d’elle-même après cette date.">
                                <input type="date" min={today} value={draft.deadline ?? ""} onChange={(e) => set("deadline", e.target.value || null)}
                                    aria-invalid={Boolean(errors.deadline)} className={input} />
                            </Field>
                            <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-4">
                                <Field label="Salaire minimum" error={errors.salary_min} locked={locked("salary_min")}>
                                    <input inputMode="numeric" value={draft.salary_min} onChange={(e) => set("salary_min", e.target.value.replace(/[^\d]/g, ""))} placeholder="Facultatif" className={input} />
                                </Field>
                                <Field label="Salaire maximum" error={errors.salary_max} locked={locked("salary_max")}>
                                    <input inputMode="numeric" value={draft.salary_max} onChange={(e) => set("salary_max", e.target.value.replace(/[^\d]/g, ""))}
                                        placeholder="Facultatif" aria-invalid={Boolean(errors.salary_max)} className={input} />
                                </Field>
                                <Field label="Devise" error={errors.currency} locked={locked("currency")}>
                                    <OptionSelect value={draft.currency} onValueChange={(v) => set("currency", v as Draft["currency"])} className={`${input} bg-white`}>
                                        {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                                    </OptionSelect>
                                </Field>
                                <Field label="Période" error={errors.salary_period} locked={locked("salary_period")}>
                                    <OptionSelect value={draft.salary_period} onValueChange={(v) => set("salary_period", v as Draft["salary_period"])} className={`${input} bg-white`}>
                                        {SALARY_PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                                    </OptionSelect>
                                </Field>
                            </div>
                            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-800 sm:col-span-2">
                                <Checkbox disabled={locked("salary_negotiable")} checked={draft.salary_negotiable} onCheckedChange={(checked) => set("salary_negotiable", checked)} />
                                Rémunération à négocier
                            </label>
                            <Field label="Avantages" error={errors.benefits} locked={locked("benefits")} hint="Un avantage par ligne (10 au maximum)." wide>
                                <textarea rows={3} value={draft.lists.benefits} onChange={(e) => setList("benefits", e.target.value)}
                                    placeholder={"Assurance santé\nFormation continue"} className={input} />
                            </Field>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <h2 className="font-display text-base font-bold text-slate-900">3. Description du poste</h2>
                            <Field label="Résumé *" error={errors.summary} hint="Une phrase affichée sur la carte de l’offre (200 caractères).">
                                <input value={draft.summary} onChange={(e) => set("summary", e.target.value)} maxLength={200}
                                    aria-invalid={Boolean(errors.summary)} className={input} />
                            </Field>
                            <Field label="Description *" error={errors.description}>
                                <textarea rows={6} value={draft.description} onChange={(e) => set("description", e.target.value)} maxLength={5000}
                                    placeholder="Le contexte, l’équipe, la mission…" aria-invalid={Boolean(errors.description)} className={input} />
                            </Field>
                            <Field label="Responsabilités principales" error={errors.responsibilities} hint="Une par ligne (12 au maximum).">
                                <textarea rows={4} value={draft.lists.responsibilities} onChange={(e) => setList("responsibilities", e.target.value)} className={input} />
                            </Field>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Field label="Objectifs clés" error={errors.objectives} hint="Un par ligne (8 au maximum).">
                                    <textarea rows={3} value={draft.lists.objectives} onChange={(e) => setList("objectives", e.target.value)} className={input} />
                                </Field>
                                <Field label="Tâches quotidiennes" error={errors.daily_tasks} hint="Une par ligne (8 au maximum).">
                                    <textarea rows={3} value={draft.lists.daily_tasks} onChange={(e) => setList("daily_tasks", e.target.value)} className={input} />
                                </Field>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">4. Profil recherché</h2>
                            <Field label="Expérience" error={errors.experience_level}>
                                <OptionSelect value={draft.experience_level} onValueChange={(v) => set("experience_level", v as Draft["experience_level"])} className={`${input} bg-white`}>
                                    {EXPERIENCE_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                                </OptionSelect>
                            </Field>
                            <Field label="Formation" error={errors.education}>
                                <input value={draft.education} onChange={(e) => set("education", e.target.value)} maxLength={150} placeholder="Ex : Licence en informatique ou équivalent" className={input} />
                            </Field>
                            <Field label="Profil recherché" error={errors.sought_profile} wide>
                                <textarea rows={4} value={draft.sought_profile} onChange={(e) => set("sought_profile", e.target.value)} maxLength={2000} className={input} />
                            </Field>
                            <div className="sm:col-span-2">
                                <TechnologyPicker value={technologies} onChange={setTechnologies} max={10}
                                    label="Technologies (catalogue Lakisaye)" error={errors.technologies} />
                            </div>
                            <Field label="Autres compétences obligatoires" error={errors.required_skills} hint="Séparées par des virgules (ex : Paie, Négociation).">
                                <input value={draft.skills.required_skills} onChange={(e) => setSkills("required_skills", e.target.value)} className={input} />
                            </Field>
                            <Field label="Compétences appréciées" error={errors.optional_skills} hint="Séparées par des virgules.">
                                <input value={draft.skills.optional_skills} onChange={(e) => setSkills("optional_skills", e.target.value)} className={input} />
                            </Field>
                            <Field label="Langues" error={errors.languages} hint="Une par ligne, ex : Français (courant).">
                                <textarea rows={2} value={draft.lists.languages} onChange={(e) => setList("languages", e.target.value)} className={input} />
                            </Field>
                            <Field label="Certifications" error={errors.certifications} hint="Une par ligne.">
                                <textarea rows={2} value={draft.lists.certifications} onChange={(e) => setList("certifications", e.target.value)} className={input} />
                            </Field>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-4">
                            <h2 className="font-display text-base font-bold text-slate-900">5. Candidature</h2>
                            <p className="text-xs text-slate-600">Ce que les candidats devront fournir.</p>
                            <div className="flex flex-wrap gap-4">
                                {([["require_cv", "CV"], ["require_cover_letter", "Lettre de motivation"], ["require_portfolio", "Portfolio"]] as const).map(([key, text]) => (
                                    <label key={key} className="inline-flex items-center gap-2 text-xs font-medium text-slate-800">
                                        <Checkbox disabled={locked(key)} checked={Boolean(draft[key])} onCheckedChange={(checked) => set(key, checked)} />
                                        {text}
                                    </label>
                                ))}
                            </div>
                            <Field label="Autres documents" error={errors.other_documents} locked={locked("other_documents")} hint="Un par ligne (5 au maximum).">
                                <textarea rows={2} value={draft.lists.other_documents} onChange={(e) => setList("other_documents", e.target.value)} className={input} />
                            </Field>
                            <div>
                                <p className="text-xs font-semibold text-slate-700">Questions aux candidats ({(draft.questions ?? []).length}/{LIST_LIMITS.questions})</p>
                                {errors.questions && <p className="mt-1 text-xs text-red-600">{errors.questions}</p>}
                                <ul className="mt-2 space-y-1.5">
                                    {(draft.questions ?? []).map((q, i) => (
                                        <li key={`${q}-${i}`} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-800">
                                            <span>{i + 1}. {q}</span>
                                            {!locked("questions") && (
                                                <button type="button" aria-label={`Supprimer la question ${i + 1}`} onClick={() => set("questions", (draft.questions ?? []).filter((_, j) => j !== i))}
                                                    className="text-slate-400 hover:text-red-600"><Trash2 className="size-3.5" /></button>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                                {!locked("questions") && (draft.questions ?? []).length < LIST_LIMITS.questions && (
                                    <div className="mt-2 flex gap-2">
                                        <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={300}
                                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); (e.currentTarget.nextElementSibling as HTMLButtonElement | null)?.click(); } }}
                                            placeholder="Ex : Pourquoi ce poste vous intéresse-t-il ?" aria-label="Nouvelle question"
                                            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none" />
                                        <button type="button" onClick={() => { if (question.trim()) { set("questions", [...(draft.questions ?? []), question.trim()]); setQuestion(""); } }}
                                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                            <Plus className="size-3.5" aria-hidden="true" /> Ajouter
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {step === 5 && (
                        <div className="space-y-4">
                            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                                <Eye className="size-4 text-blue-700" aria-hidden="true" /> 6. Aperçu de l’offre
                            </h2>
                            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs">
                                <p className="font-semibold text-blue-700">
                                    {label(CONTRACT_TYPES, draft.contract_type ?? "cdi")} · {label(WORK_MODES, draft.work_mode ?? "hybrid")} · {draft.location}
                                </p>
                                <h3 className="font-display text-xl font-bold text-slate-900">{draft.title}</h3>
                                <p className="text-sm text-slate-700">{draft.summary}</p>
                                <p className="pt-2 font-mono font-semibold text-slate-900">
                                    {formatSalary(preview as never)}{draft.deadline ? ` · Clôture le ${formatDate(draft.deadline)}` : ""}
                                </p>
                            </div>
                            <p className="text-xs text-slate-600">
                                {job?.status === "published" ? "Les modifications seront visibles immédiatement." : "Une fois publiée, l’offre apparaît dans la liste publique des offres d’emploi."}
                            </p>
                        </div>
                    )}

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                        <button type="button" disabled={step === 0} onClick={() => { setErrors({}); setStep((s) => Math.max(0, s - 1)); }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                            <ArrowLeft className="size-3.5" aria-hidden="true" /> Précédent
                        </button>
                        {step < STEPS.length - 1 ? (
                            <button type="button" onClick={next}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                                Suivant <ArrowRight className="size-3.5" aria-hidden="true" />
                            </button>
                        ) : (
                            <button type="button" disabled={saving !== null}
                                onClick={() => submit(job && job.status !== "draft" ? job.status : "published")}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                                <CheckCircle2 className="size-4" aria-hidden="true" />
                                {saving && saving !== "draft" ? "Enregistrement…" : job && job.status !== "draft" ? "Enregistrer les modifications" : "Publier l’offre"}
                            </button>
                        )}
                    </div>
                </section>
            </div>
        </OpportunitiesShell>
    );
}
