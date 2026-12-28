"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Eye, Lock, Plus, Save, Trash2 } from "lucide-react";

import { OpportunitiesShell } from "@/components/opportunities/OpportunitiesShell";
import { OptionSelect } from "@/components/shared/OptionSelect";
import { useSession } from "@/features/auth/components/SessionProvider";
import { CURRENCIES, DOMAINS, EXPERIENCE_LEVELS, WORK_MODES, formatDate } from "@/features/opportunities/constants";
import { publishableOrganizationsQuery } from "@/features/opportunities/queries";
import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import {
    CATEGORIES, FORMATS, LIST_LIMITS, MAX_MILESTONES, MAX_PRIZES, MODES, PRICED, TERMS, UNITS, formatCompensation,
    modelsFor,
} from "../constants";
import { missionKeys, missionQuery } from "../queries";
import { createMission, updateMission } from "../services/missions-service";
import type { Milestone, Mission, MissionInput, ParticipationMode } from "../types";

const STEPS = [
    { label: "Informations générales", fields: ["organization", "title", "category", "domain", "summary", "description", "location", "work_mode"] },
    { label: "Participation", fields: ["mode", "participation_format", "max_team_size", "max_participants", "experience_level", "technologies", "skills"] },
    { label: "Réalisation", fields: ["objectives", "problem", "specifications", "deliverables", "acceptance_criteria", "conditions"] },
    { label: "Rémunération", fields: ["compensation_model", "amount", "amount_max", "currency", "estimated_units", "compensation_terms", "milestones", "prizes"] },
    { label: "Calendrier", fields: ["start_date", "proposal_deadline", "delivery_deadline", "estimated_duration"] },
    { label: "Aperçu", fields: ["status"] },
] as const;

type Status = "draft" | "open";

type Draft = Omit<MissionInput, "technologies" | "amount" | "amount_max" | "estimated_units" | "deliverables" | "acceptance_criteria" | "skills" | "milestones" | "prizes" | "max_team_size" | "max_participants" | "status"> & {
    max_team_size: string;
    max_participants: string;
    prizes: { title: string; amount: string }[];
    amount: string;
    amount_max: string;
    estimated_units: string;
    deliverables: string;
    acceptance_criteria: string;
    skills: string;
    milestones: { title: string; percentage: string }[];
};

const lines = (text: string) => text.split("\n").map((s) => s.trim()).filter(Boolean);
const commas = (text: string) => text.split(",").map((s) => s.trim()).filter(Boolean);
const number = (value: string) => (value.trim() ? Number(value.replace(/\s/g, "")) : null);
const today = () => new Date().toISOString().slice(0, 10);

function emptyDraft(): Draft {
    return {
        organization: "", title: "", category: "service", domain: "software", summary: "", description: "",
        mode: "attribution", participation_format: "individual", max_team_size: "4", max_participants: "",
        prizes: [{ title: "1er prix", amount: "" }],
        objectives: "", problem: "", specifications: "", deliverables: "", acceptance_criteria: "", conditions: "",
        location: "", work_mode: "remote", experience_level: "any", skills: "", compensation_model: "fixed",
        amount: "", amount_max: "", currency: "USD", estimated_units: "", compensation_terms: "",
        milestones: [{ title: "Cadrage", percentage: "30" }, { title: "Livraison finale", percentage: "70" }],
        start_date: null, proposal_deadline: null, delivery_deadline: null, estimated_duration: "",
    };
}

function draftOf(m: Mission): Draft {
    return {
        organization: m.publisher.kind === "organization" ? m.publisher.handle : "", title: m.title, category: m.category,
        mode: m.mode, participation_format: m.participation_format, max_team_size: m.max_team_size?.toString() ?? "4",
        max_participants: m.max_participants?.toString() ?? "",
        prizes: m.prizes.length ? m.prizes.map((p) => ({ title: p.title, amount: String(p.amount) })) : emptyDraft().prizes,
        domain: m.domain, summary: m.summary, description: m.description, objectives: m.objectives ?? "", problem: m.problem ?? "",
        specifications: m.specifications ?? "", deliverables: m.deliverables.join("\n"),
        acceptance_criteria: m.acceptance_criteria.join("\n"), conditions: m.conditions ?? "", location: m.location,
        work_mode: m.work_mode, experience_level: m.experience_level, skills: m.skills.join(", "),
        compensation_model: m.compensation_model, amount: m.amount?.toString() ?? "", amount_max: m.amount_max?.toString() ?? "",
        currency: m.currency, estimated_units: m.estimated_units?.toString() ?? "", compensation_terms: m.compensation_terms ?? "",
        milestones: m.milestones.length ? m.milestones.map((s) => ({ title: s.title, percentage: String(s.percentage) }))
            : emptyDraft().milestones,
        start_date: m.start_date, proposal_deadline: m.proposal_deadline, delivery_deadline: m.delivery_deadline,
        estimated_duration: m.estimated_duration ?? "",
    };
}

function toInput(draft: Draft, technologies: SelectedTechnology[], status: Status | undefined, editing: boolean): Partial<MissionInput> {
    const { organization, amount, amount_max, estimated_units, deliverables, acceptance_criteria, skills, milestones,
        prizes, max_team_size, max_participants, ...rest } = draft;
    const model = draft.compensation_model ?? "fixed";
    const competition = draft.mode === "competition";
    return {
        ...rest, ...(editing ? {} : { organization }),
        participation_format: competition ? draft.participation_format : "individual",
        max_team_size: competition && draft.participation_format !== "individual" ? number(max_team_size) : null,
        max_participants: draft.mode === "attribution" ? null : number(max_participants),
        prizes: model === "reward"
            ? prizes.filter((p) => p.title.trim() && p.amount.trim()).map((p) => ({ title: p.title.trim(), amount: number(p.amount) ?? 0 }))
            : [],
        amount: PRICED.includes(model) ? number(amount) : null,
        amount_max: model === "negotiable" ? number(amount_max) : null,
        estimated_units: UNITS.includes(model) ? number(estimated_units) : null,
        compensation_terms: TERMS.includes(model) ? draft.compensation_terms : "",
        milestones: model === "milestones"
            ? milestones.filter((s) => s.title.trim()).map((s): Milestone => ({ title: s.title.trim(), percentage: Number(s.percentage) || 0 }))
            : [],
        start_date: draft.start_date || null, proposal_deadline: draft.proposal_deadline || null,
        delivery_deadline: draft.delivery_deadline || null,
        technologies: technologies.map((t) => t.id),
        deliverables: lines(deliverables), acceptance_criteria: lines(acceptance_criteria), skills: commas(skills),
        status,
    };
}

/** Vérifications de l'étape avant de passer à la suivante (le serveur revérifie tout). */
export function checkStep(step: number, draft: Draft): Record<string, string> {
    const errors: Record<string, string> = {};
    const model = draft.compensation_model ?? "fixed";
    if (step === 0) {
        if (draft.title.trim().length < 3) errors.title = "Au moins 3 caractères.";
        if ((draft.summary ?? "").trim().length < 10) errors.summary = "Au moins 10 caractères.";
        if (draft.description.trim().length < 30) errors.description = "Au moins 30 caractères.";
        if (draft.location.trim().length < 2) errors.location = "Indiquez une ville (ou « Télétravail »).";
    }
    if (step === 1) {
        if (commas(draft.skills).length > LIST_LIMITS.skills) errors.skills = `${LIST_LIMITS.skills} compétences au maximum.`;
        const size = number(draft.max_team_size), count = number(draft.max_participants);
        if (draft.mode === "competition" && draft.participation_format !== "individual" && !(size && size >= 2 && size <= 10)) {
            errors.max_team_size = "Une équipe compte de 2 à 10 membres.";
        }
        if (draft.mode === "competition" && count !== null && count < 2) errors.max_participants = "Au moins 2 participants, ou laissez vide.";
        if (draft.mode === "collaboration" && !(count && count >= 2 && count <= 20)) {
            errors.max_participants = "Une collaboration réunit de 2 à 20 contributeurs.";
        }
    }
    if (step === 2) {
        if (lines(draft.deliverables).length > LIST_LIMITS.deliverables) errors.deliverables = `${LIST_LIMITS.deliverables} éléments au maximum.`;
        if (lines(draft.acceptance_criteria).length > LIST_LIMITS.acceptance_criteria) errors.acceptance_criteria = `${LIST_LIMITS.acceptance_criteria} éléments au maximum.`;
    }
    if (step === 3) {
        const amount = number(draft.amount), max = number(draft.amount_max);
        if (PRICED.includes(model) && !amount) errors.amount = "Indiquez le montant.";
        if (model === "negotiable" && amount && max && max < amount) errors.amount_max = "Le maximum doit être supérieur ou égal au minimum.";
        if (TERMS.includes(model) && !(draft.compensation_terms ?? "").trim()) errors.compensation_terms = "Précisez la rétribution proposée.";
        if (model === "reward" && amount) {
            const total = draft.prizes.reduce((sum, p) => sum + (number(p.amount) ?? 0), 0);
            if (total > amount) errors.prizes = "Les prix dépassent la dotation totale.";
        }
        if (model === "milestones") {
            const steps = draft.milestones.filter((s) => s.title.trim());
            const total = steps.reduce((sum, s) => sum + (Number(s.percentage) || 0), 0);
            if (!steps.length) errors.milestones = "Ajoutez au moins une étape.";
            else if (total !== 100) errors.milestones = `Les pourcentages totalisent ${total} % au lieu de 100 %.`;
        }
    }
    if (step === 4) {
        if (draft.proposal_deadline && draft.proposal_deadline < today()) errors.proposal_deadline = "La date limite est passée.";
        if (draft.start_date && draft.delivery_deadline && draft.delivery_deadline < draft.start_date) errors.delivery_deadline = "La livraison ne peut pas précéder le début.";
        if (draft.proposal_deadline && draft.delivery_deadline && draft.delivery_deadline < draft.proposal_deadline) {
            errors.delivery_deadline = draft.mode === "competition" ? "La remise ne peut pas précéder la fin des inscriptions."
                : "La livraison ne peut pas précéder la fin des propositions.";
        }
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

/** Publier (/opportunites/missions/nouvelle) ou modifier (/…/[id]/modifier) une mission. */
export function MissionForm({ id }: { id?: string }) {
    const editing = Boolean(id);
    const existing = useQuery({ ...missionQuery(id ?? ""), enabled: editing });
    const organizations = useQuery(publishableOrganizationsQuery());

    if ((editing && existing.isLoading) || organizations.isLoading) {
        return <OpportunitiesShell activeSection="missions"><div className="mx-auto h-96 max-w-4xl skeleton rounded-xl" aria-busy="true" /></OpportunitiesShell>;
    }
    const mission = existing.data;
    const blocked = editing && mission && (!mission.can_manage || !["draft", "open"].includes(mission.status));
    const failure = (editing && existing.error) || organizations.error;
    if (failure || blocked) {
        return (
            <OpportunitiesShell activeSection="missions">
                <div className="surface mx-auto max-w-xl p-8 text-center">
                    <p className="font-display text-lg font-bold text-slate-900">Modification impossible</p>
                    <p className="mt-1 text-sm text-slate-600">
                        {failure ? getErrorMessage(failure) : mission && !mission.can_manage
                            ? "Seul le publieur de la mission peut la modifier."
                            : "Une mission attribuée, terminée ou annulée ne se modifie plus."}
                    </p>
                    <Link href={mission ? `/opportunites/missions/${mission.id}` : "/opportunites/missions"} className="mt-4 inline-flex text-xs font-semibold text-blue-700 hover:underline">Retour</Link>
                </div>
            </OpportunitiesShell>
        );
    }
    return <MissionWizard key={mission?.updated_at ?? "new"} mission={mission} organizations={organizations.data ?? []} />;
}

function MissionWizard({ mission, organizations }: { mission?: Mission; organizations: { name: string; slug: string }[] }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user } = useSession();
    const editing = Boolean(mission);
    const [draft, setDraft] = useState<Draft>(() => (mission ? draftOf(mission) : emptyDraft()));
    const [technologies, setTechnologies] = useState<SelectedTechnology[]>(() => mission?.technologies ?? []);
    const [step, setStep] = useState(0);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [saving, setSaving] = useState<Status | null>(null);
    const model = draft.compensation_model ?? "fixed";

    const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
    const competition = draft.mode === "competition";
    // Conditions auxquelles des membres ont déjà répondu (le serveur les refuse aussi).
    const locked = (field: string) => mission?.locked_fields.includes(field) ?? false;
    const answered = Boolean(mission?.locked_fields.length);
    // Une date annoncée ne peut qu'être repoussée ; déjà passée, elle peut rester telle quelle.
    const check = (index: number) => {
        const found = checkStep(index, draft);
        if (mission?.status === "open" && draft.proposal_deadline === mission.proposal_deadline) delete found.proposal_deadline;
        return found;
    };
    const setMode = (mode: ParticipationMode) => setDraft((d) => {
        const allowed = modelsFor(mode).map((m) => m.value);
        const current = d.compensation_model ?? "fixed";
        return { ...d, mode, compensation_model: allowed.includes(current) ? current : allowed[0] };
    });
    const setPrize = (i: number, patch: Partial<Draft["prizes"][number]>) =>
        set("prizes", draft.prizes.map((p, j) => (j === i ? { ...p, ...patch } : p)));
    const setMilestone = (i: number, patch: Partial<Draft["milestones"][number]>) =>
        set("milestones", draft.milestones.map((s, j) => (j === i ? { ...s, ...patch } : s)));
    const progress = Math.round(((step + 1) / STEPS.length) * 100);

    const next = () => {
        const found = check(step);
        setErrors(found);
        if (Object.keys(found).length === 0) setStep((s) => Math.min(STEPS.length - 1, s + 1));
    };

    const submit = async (status: Status) => {
        for (let s = 0; s < (status === "draft" ? 1 : STEPS.length - 1); s++) {
            const found = check(s);
            if (Object.keys(found).length) { setErrors(found); setStep(s); return; }
        }
        setSaving(status);
        setFormError(null);
        try {
            const data = toInput(draft, technologies, mission && mission.status !== "draft" ? undefined : status, editing);
            const saved = mission ? await updateMission(mission.id, { ...data, version: mission.updated_at }) : await createMission(data as MissionInput);
            queryClient.setQueryData(missionKeys.detail(saved.id), saved);
            void queryClient.invalidateQueries({ queryKey: missionKeys.lists() });
            router.push(`/opportunites/missions/${saved.id}`);
        } catch (err) {
            setSaving(null);
            const body = isApiError(err) && err.status === 400 ? (err.data as Record<string, string[] | string>) : null;
            if (body && typeof body === "object" && !Array.isArray(body)) {
                const fieldErrors: Record<string, string> = {};
                for (const [key, value] of Object.entries(body)) fieldErrors[key] = Array.isArray(value) ? String(value[0]) : String(value);
                setErrors(fieldErrors);
                const first = STEPS.findIndex((s) => s.fields.some((f) => f in fieldErrors));
                if (first >= 0) setStep(first);
                else setFormError(Object.values(fieldErrors)[0] ?? getErrorMessage(err));
            } else {
                setFormError(Array.isArray(body) ? String(body[0]) : getErrorMessage(err));
            }
        }
    };

    const label = <T extends string>(list: { value: T; label: string }[], value: T) => list.find((i) => i.value === value)?.label ?? value;
    const preview = {
        compensation_model: model, amount: number(draft.amount), amount_max: number(draft.amount_max),
        currency: draft.currency ?? "USD", estimated_units: number(draft.estimated_units), compensation_terms: draft.compensation_terms ?? "",
    };
    const publisherName = draft.organization
        ? organizations.find((o) => o.slug === draft.organization)?.name ?? draft.organization
        : (user?.display || user?.username) ?? "vous";

    return (
        <OpportunitiesShell activeSection="missions">
            <div className="mx-auto max-w-4xl space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <Link href={mission ? `/opportunites/missions/${mission.id}` : "/opportunites/missions"}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700">
                            <ArrowLeft className="size-3.5" aria-hidden="true" /> {mission ? "Retour à la mission" : "Retour aux missions"}
                        </Link>
                        <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">{mission ? "Modifier la mission" : "Publier une mission"}</h1>
                    </div>
                    {(!mission || mission.status === "draft") && (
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

                    {answered && step < 5 && (
                        <p className="mb-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                            {step === 4 ? "Des membres comptent sur les dates limites annoncées : elles ne peuvent être que repoussées."
                                : "Des membres ont répondu à ces conditions : les champs grisés ne changent plus. Pour les changer, annulez la mission et publiez-en une nouvelle."}
                        </p>
                    )}

                    {step === 0 && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">1. Informations générales</h2>
                            <Field label="Publiée par" wide error={errors.organization}
                                hint={editing ? "Le publieur d’une mission ne change pas." : "En votre nom, ou au nom d’une organisation que vous gérez."}>
                                <OptionSelect value={draft.organization} disabled={editing} onValueChange={(v) => set("organization", v)} className={`${input} bg-white disabled:bg-slate-50`}>
                                    <option value="">Moi-même ({(user?.display || user?.username) ?? "mon profil"})</option>
                                    {(editing && mission?.publisher.kind === "organization"
                                        ? [{ name: mission.publisher.name, slug: mission.publisher.handle }] : organizations).map((o) => (
                                        <option key={o.slug} value={o.slug}>{o.name}</option>
                                    ))}
                                </OptionSelect>
                            </Field>
                            <Field label="Titre de la mission *" error={errors.title} locked={locked("title")} wide>
                                <input value={draft.title} onChange={(e) => set("title", e.target.value)} maxLength={120}
                                    placeholder="Ex : Intégrer le paiement Mobile Money à notre boutique" aria-invalid={Boolean(errors.title)} className={input} />
                            </Field>
                            <Field label="Catégorie *" error={errors.category} locked={locked("category")}>
                                <OptionSelect value={draft.category} onValueChange={(v) => set("category", v as Draft["category"])} className={`${input} bg-white`}>
                                    {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                                </OptionSelect>
                            </Field>
                            <Field label="Domaine *" error={errors.domain}>
                                <OptionSelect value={draft.domain} onValueChange={(v) => set("domain", v as Draft["domain"])} className={`${input} bg-white`}>
                                    {DOMAINS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                                </OptionSelect>
                            </Field>
                            <Field label="Résumé *" error={errors.summary} wide hint="Une phrase, affichée sur la carte de la mission (200 caractères).">
                                <input value={draft.summary} onChange={(e) => set("summary", e.target.value)} maxLength={200} aria-invalid={Boolean(errors.summary)} className={input} />
                            </Field>
                            <Field label="Description complète *" error={errors.description} locked={locked("description")} wide>
                                <textarea rows={6} value={draft.description} onChange={(e) => set("description", e.target.value)} maxLength={5000}
                                    placeholder="Le besoin, le contexte, ce qui existe déjà…" aria-invalid={Boolean(errors.description)} className={input} />
                            </Field>
                            <Field label="Lieu *" error={errors.location} locked={locked("location")} hint="Ville et pays, ou « Télétravail ».">
                                <input value={draft.location} onChange={(e) => set("location", e.target.value)} maxLength={100}
                                    placeholder="Ex : Goma / Télétravail" aria-invalid={Boolean(errors.location)} className={input} />
                            </Field>
                            <Field label="Mode de travail" error={errors.work_mode} locked={locked("work_mode")}>
                                <OptionSelect value={draft.work_mode} onValueChange={(v) => set("work_mode", v as Draft["work_mode"])} className={`${input} bg-white`}>
                                    {WORK_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                                </OptionSelect>
                            </Field>
                        </div>
                    )}

                    {step === 1 && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">2. Participation</h2>
                            <div className="space-y-2 sm:col-span-2">
                                <p className="text-xs font-semibold text-slate-700">Mode de participation</p>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Mode de participation">
                                    {MODES.map((m) => (
                                        <button key={m.value} type="button" role="radio" aria-checked={draft.mode === m.value}
                                            disabled={locked("mode") && draft.mode !== m.value} onClick={() => setMode(m.value)}
                                            className={`rounded-xl p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${draft.mode === m.value
                                                ? "border-2 border-blue-600 bg-blue-50/50" : "border border-slate-200 hover:bg-slate-50"}`}>
                                            <span className="block text-sm font-bold text-slate-900">{m.label}</span>
                                            <span className="mt-0.5 block text-[11px] text-slate-600">{m.hint}</span>
                                        </button>
                                    ))}
                                </div>
                                {errors.mode && <p className="text-xs text-red-600">{errors.mode}</p>}
                            </div>
                            {draft.mode === "competition" && (
                                <>
                                    <Field label="Format" error={errors.participation_format} locked={locked("participation_format")}>
                                        <OptionSelect value={draft.participation_format} onValueChange={(v) => set("participation_format", v as Draft["participation_format"])} className={`${input} bg-white`}>
                                            {FORMATS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                                        </OptionSelect>
                                    </Field>
                                    {draft.participation_format !== "individual" ? (
                                        <Field label="Taille maximale d’une équipe *" error={errors.max_team_size} locked={locked("max_team_size")} hint="De 2 à 10 membres, chef compris.">
                                            <input type="number" min={2} max={10} value={draft.max_team_size} onChange={(e) => set("max_team_size", e.target.value)} aria-invalid={Boolean(errors.max_team_size)} className={input} />
                                        </Field>
                                    ) : <div className="hidden sm:block" />}
                                    <Field label="Nombre maximal de participants" error={errors.max_participants} hint={answered ? "Peut augmenter, plus diminuer." : "Vide : sans limite."}>
                                        <input type="number" min={2} value={draft.max_participants} onChange={(e) => set("max_participants", e.target.value)} aria-invalid={Boolean(errors.max_participants)} className={input} />
                                    </Field>
                                </>
                            )}
                            {draft.mode === "collaboration" && (
                                <Field label="Nombre de contributeurs recherchés *" error={errors.max_participants} hint="De 2 à 20 : vous en retiendrez au plus autant.">
                                    <input type="number" min={2} max={20} value={draft.max_participants} onChange={(e) => set("max_participants", e.target.value)} aria-invalid={Boolean(errors.max_participants)} className={input} />
                                </Field>
                            )}
                            <Field label="Niveau d’expérience" error={errors.experience_level}>
                                <OptionSelect value={draft.experience_level} onValueChange={(v) => set("experience_level", v as Draft["experience_level"])} className={`${input} bg-white`}>
                                    {EXPERIENCE_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                                </OptionSelect>
                            </Field>
                            <Field label="Compétences recherchées" error={errors.skills} hint="Séparées par des virgules (12 au maximum).">
                                <input value={draft.skills} onChange={(e) => set("skills", e.target.value)} placeholder="Ex : API REST, Paiement mobile" className={input} />
                            </Field>
                            <div className="sm:col-span-2">
                                <TechnologyPicker value={technologies} onChange={setTechnologies} max={10}
                                    label="Technologies (catalogue Lakisaye)" error={errors.technologies} />
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">3. Réalisation</h2>
                            <Field label="Contexte et objectifs" error={errors.objectives} wide>
                                <textarea rows={3} value={draft.objectives} onChange={(e) => set("objectives", e.target.value)} maxLength={3000} className={input} />
                            </Field>
                            <Field label="Problème à résoudre" error={errors.problem} wide>
                                <textarea rows={3} value={draft.problem} onChange={(e) => set("problem", e.target.value)} maxLength={3000} className={input} />
                            </Field>
                            <Field label="Cahier des charges" error={errors.specifications} locked={locked("specifications")} wide>
                                <textarea rows={5} value={draft.specifications} onChange={(e) => set("specifications", e.target.value)} maxLength={5000} className={input} />
                            </Field>
                            <Field label="Livrables attendus" error={errors.deliverables} locked={locked("deliverables")} hint="Un par ligne.">
                                <textarea rows={4} value={draft.deliverables} onChange={(e) => set("deliverables", e.target.value)} placeholder={"Code source documenté\nGuide de déploiement"} className={input} />
                            </Field>
                            <Field label="Critères d’acceptation" error={errors.acceptance_criteria} locked={locked("acceptance_criteria")} hint="Un par ligne.">
                                <textarea rows={4} value={draft.acceptance_criteria} onChange={(e) => set("acceptance_criteria", e.target.value)} placeholder={"Tests automatisés au vert\nDémonstration validée"} className={input} />
                            </Field>
                            <Field label="Conditions de participation" error={errors.conditions} locked={locked("conditions")} wide hint="Propriété du code, confidentialité, disponibilité attendue…">
                                <textarea rows={3} value={draft.conditions} onChange={(e) => set("conditions", e.target.value)} maxLength={2000} className={input} />
                            </Field>
                        </div>
                    )}

                    {step === 3 && (
                        <fieldset disabled={locked("amount")} className="grid min-w-0 grid-cols-1 gap-4 disabled:opacity-60 sm:grid-cols-2">
                            <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">4. Rémunération</h2>
                            <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 sm:col-span-2">
                                Information affichée sur la mission : Lakisaye ne traite aucun paiement, il se règle directement avec le prestataire.
                            </p>
                            <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-4" role="radiogroup" aria-label="Modèle de rémunération">
                                {modelsFor(draft.mode ?? "attribution").map((m) => (
                                    <button key={m.value} type="button" role="radio" aria-checked={model === m.value} onClick={() => set("compensation_model", m.value)}
                                        className={`rounded-xl border p-2.5 text-left transition-colors ${model === m.value ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600" : "border-slate-200 hover:bg-slate-50"}`}>
                                        <span className="block text-xs font-bold text-slate-900">{m.label}</span>
                                        <span className="mt-0.5 block text-[10px] leading-snug text-slate-500">{m.hint}</span>
                                    </button>
                                ))}
                            </div>
                            {PRICED.includes(model) && (
                                <>
                                    <Field label={model === "negotiable" ? "Budget minimum *" : model === "hourly" ? "Tarif horaire *" : model === "daily" ? "Tarif journalier *" : model === "milestones" ? "Montant total *" : model === "reward" ? "Dotation totale *" : "Montant *"} error={errors.amount}>
                                        <input inputMode="numeric" value={draft.amount} onChange={(e) => set("amount", e.target.value)} aria-invalid={Boolean(errors.amount)} className={input} />
                                    </Field>
                                    <Field label="Devise" error={errors.currency}>
                                        <OptionSelect value={draft.currency} onValueChange={(v) => set("currency", v as Draft["currency"])} className={`${input} bg-white`}>
                                            {CURRENCIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                                        </OptionSelect>
                                    </Field>
                                </>
                            )}
                            {model === "reward" && (
                                <div className="sm:col-span-2">
                                    <p className="text-xs font-semibold text-slate-700">Prix par rang ({draft.prizes.length}/{MAX_PRIZES})</p>
                                    <p className="text-[11px] text-slate-500">Facultatif : le 1er prix va au 1er du classement, et ainsi de suite.</p>
                                    {errors.prizes && <p className="mt-1 text-xs text-red-600">{errors.prizes}</p>}
                                    <ul className="mt-2 space-y-2">
                                        {draft.prizes.map((p, i) => (
                                            <li key={i} className="flex items-center gap-2">
                                                <span className="w-6 text-right font-mono text-xs font-bold text-slate-500">{i + 1}.</span>
                                                <input value={p.title} onChange={(e) => setPrize(i, { title: e.target.value })} maxLength={120}
                                                    aria-label={`Intitulé du prix ${i + 1}`} placeholder={`${i + 1}${i ? "e" : "er"} prix`} className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
                                                <input inputMode="numeric" value={p.amount} onChange={(e) => setPrize(i, { amount: e.target.value })}
                                                    aria-label={`Montant du prix ${i + 1}`} placeholder="Montant" className="w-28 rounded-xl border border-slate-200 px-3 py-2 text-right text-sm focus:border-blue-600 focus:outline-none" />
                                                <button type="button" aria-label={`Supprimer le prix ${i + 1}`} onClick={() => set("prizes", draft.prizes.filter((_, j) => j !== i))}
                                                    className="text-slate-400 hover:text-red-600"><Trash2 className="size-4" /></button>
                                            </li>
                                        ))}
                                    </ul>
                                    {draft.prizes.length < MAX_PRIZES && (
                                        <button type="button" onClick={() => set("prizes", [...draft.prizes, { title: `${draft.prizes.length + 1}e prix`, amount: "" }])}
                                            className="mt-2 inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                            <Plus className="size-3.5" aria-hidden="true" /> Ajouter un prix
                                        </button>
                                    )}
                                </div>
                            )}
                            {model === "negotiable" && (
                                <Field label="Budget maximum" error={errors.amount_max}>
                                    <input inputMode="numeric" value={draft.amount_max} onChange={(e) => set("amount_max", e.target.value)} aria-invalid={Boolean(errors.amount_max)} className={input} />
                                </Field>
                            )}
                            {UNITS.includes(model) && (
                                <Field label={model === "hourly" ? "Heures estimées" : "Jours estimés"} error={errors.estimated_units}>
                                    <input inputMode="numeric" value={draft.estimated_units} onChange={(e) => set("estimated_units", e.target.value)} className={input} />
                                </Field>
                            )}
                            {TERMS.includes(model) && (
                                <Field label={model === "equity" ? "Part du capital proposée *" : "Forme de rétribution *"} error={errors.compensation_terms} wide>
                                    <input value={draft.compensation_terms} onChange={(e) => set("compensation_terms", e.target.value)} maxLength={200}
                                        placeholder={model === "equity" ? "Ex : 2 à 4 % selon l’implication" : "Ex : Licence offerte + mise en avant"} aria-invalid={Boolean(errors.compensation_terms)} className={input} />
                                </Field>
                            )}
                            {model === "milestones" && (
                                <div className="sm:col-span-2">
                                    <p className="text-xs font-semibold text-slate-700">Étapes de paiement ({draft.milestones.length}/{MAX_MILESTONES})</p>
                                    {errors.milestones && <p className="mt-1 text-xs text-red-600">{errors.milestones}</p>}
                                    <ul className="mt-2 space-y-2">
                                        {draft.milestones.map((s, i) => (
                                            <li key={i} className="flex items-center gap-2">
                                                <input value={s.title} onChange={(e) => setMilestone(i, { title: e.target.value })} maxLength={120}
                                                    aria-label={`Étape ${i + 1}`} placeholder={`Étape ${i + 1}`} className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none" />
                                                <input inputMode="numeric" value={s.percentage} onChange={(e) => setMilestone(i, { percentage: e.target.value })}
                                                    aria-label={`Pourcentage de l’étape ${i + 1}`} className="w-20 rounded-xl border border-slate-200 px-3 py-2 text-right text-sm focus:border-blue-600 focus:outline-none" />
                                                <span className="text-xs text-slate-500">%</span>
                                                <button type="button" aria-label={`Supprimer l’étape ${i + 1}`} onClick={() => set("milestones", draft.milestones.filter((_, j) => j !== i))}
                                                    className="text-slate-400 hover:text-red-600"><Trash2 className="size-4" /></button>
                                            </li>
                                        ))}
                                    </ul>
                                    {draft.milestones.length < MAX_MILESTONES && (
                                        <button type="button" onClick={() => set("milestones", [...draft.milestones, { title: "", percentage: "" }])}
                                            className="mt-2 inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                                            <Plus className="size-3.5" aria-hidden="true" /> Ajouter une étape
                                        </button>
                                    )}
                                </div>
                            )}
                        </fieldset>
                    )}

                    {step === 4 && (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <h2 className="font-display text-base font-bold text-slate-900 sm:col-span-2">5. Calendrier</h2>
                            <Field label="Date de début" error={errors.start_date}>
                                <input type="date" value={draft.start_date ?? ""} onChange={(e) => set("start_date", e.target.value || null)} className={input} />
                            </Field>
                            <Field label={competition ? "Date limite d’inscription" : "Date limite des propositions"} error={errors.proposal_deadline}
                                hint={competition ? "Vide : inscriptions ouvertes jusqu’à la clôture." : "Vide : propositions ouvertes jusqu’à l’attribution."}>
                                <input type="date" min={today()} value={draft.proposal_deadline ?? ""} onChange={(e) => set("proposal_deadline", e.target.value || null)} aria-invalid={Boolean(errors.proposal_deadline)} className={input} />
                            </Field>
                            <Field label={competition ? "Date limite de remise des travaux" : "Date limite de livraison"} error={errors.delivery_deadline}>
                                <input type="date" value={draft.delivery_deadline ?? ""} onChange={(e) => set("delivery_deadline", e.target.value || null)} aria-invalid={Boolean(errors.delivery_deadline)} className={input} />
                            </Field>
                            <Field label="Durée estimée" error={errors.estimated_duration}>
                                <input value={draft.estimated_duration} onChange={(e) => set("estimated_duration", e.target.value)} maxLength={60} placeholder="Ex : 4 semaines" className={input} />
                            </Field>
                        </div>
                    )}

                    {step === 5 && (
                        <div className="space-y-4">
                            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                                <Eye className="size-4 text-blue-700" aria-hidden="true" /> 6. Aperçu de la mission
                            </h2>
                            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-5 text-xs">
                                <p className="font-semibold text-blue-700">
                                    {label(CATEGORIES, draft.category ?? "service")} · {label(MODES, draft.mode ?? "attribution")} · {label(WORK_MODES, draft.work_mode ?? "remote")} · {draft.location}
                                </p>
                                <h3 className="font-display text-xl font-bold text-slate-900">{draft.title}</h3>
                                <p className="text-slate-500">Publiée par {publisherName}</p>
                                <p className="text-sm text-slate-700">{draft.summary}</p>
                                <p className="pt-2 font-mono font-semibold text-slate-900">
                                    {formatCompensation(preview)}{draft.proposal_deadline ? ` · Propositions jusqu’au ${formatDate(draft.proposal_deadline)}` : ""}
                                </p>
                            </div>
                            <p className="text-xs text-slate-600">
                                {mission?.status === "open" ? "Les modifications seront visibles immédiatement."
                                    : "Une fois publiée, la mission apparaît dans la liste publique et les membres peuvent vous envoyer leurs propositions."}
                            </p>
                        </div>
                    )}

                    <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                        <button type="button" disabled={step === 0} onClick={() => { setErrors({}); setStep((s) => Math.max(0, s - 1)); }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40">
                            <ArrowLeft className="size-3.5" aria-hidden="true" /> Précédent
                        </button>
                        {step < STEPS.length - 1 ? (
                            <button type="button" onClick={next} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                                Suivant <ArrowRight className="size-3.5" aria-hidden="true" />
                            </button>
                        ) : (
                            <button type="button" disabled={saving !== null} onClick={() => submit("open")}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                                <CheckCircle2 className="size-4" aria-hidden="true" />
                                {saving === "open" ? "Enregistrement…" : mission?.status === "open" ? "Enregistrer les modifications" : "Publier la mission"}
                            </button>
                        )}
                    </div>
                </section>
            </div>
        </OpportunitiesShell>
    );
}
