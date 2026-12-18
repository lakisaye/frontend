"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    AlertCircle, Briefcase, Building2, CheckCircle2, Circle, Download, ExternalLink, FileText, GraduationCap, MapPin,
    Pencil, Star, Trash2, Upload,
} from "lucide-react";

import { OpportunitiesShell } from "@/components/opportunities/OpportunitiesShell";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { profileCompletion } from "@/features/profiles/constants";
import { ProfileAvatar } from "@/features/profiles/components/ProfileAvatar";
import { profileKeys, profileQuery } from "@/features/profiles/queries";
import { updateMyProfile } from "@/features/profiles/services/profiles-service";
import type { Profile } from "@/features/profiles/types";
import { getErrorMessage } from "@/lib/api/errors";

import { MAX_STORED_CVS, formatDate, formatSize, pdfProblem } from "../constants";
import { applicationKeys, cvsQuery } from "../queries";
import { deleteCv, updateCv, uploadCv } from "../services/applications-service";
import type { StoredCv } from "../types";

const period = (start: string, end?: string | null) => {
    const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("fr-FR", { month: "short", year: "numeric" });
    return `${fmt(start)} – ${end ? fmt(end) : "aujourd’hui"}`;
};

function Section({ title, icon: Icon, children, action }: {
    title: string;
    icon: typeof Briefcase;
    children: ReactNode;
    action?: ReactNode;
}) {
    return (
        <section className="surface p-6">
            <div className="flex items-center justify-between gap-3">
                <h2 className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900">
                    <Icon className="size-4 text-blue-700" aria-hidden="true" /> {title}
                </h2>
                {action}
            </div>
            <div className="mt-4">{children}</div>
        </section>
    );
}

const editLink = (
    <Link href="/profile" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">
        <Pencil className="size-3.5" aria-hidden="true" /> Modifier
    </Link>
);

/**
 * Profil professionnel (/opportunites/profil) : le profil Lakisaye vu comme un dossier
 * de candidature, plus les CV enregistrés pour postuler en un clic.
 */
export function ProfessionalProfile() {
    const profile = useQuery(profileQuery());
    const cvs = useQuery(cvsQuery());

    if (profile.isLoading) {
        return <OpportunitiesShell activeSection="profile"><div className="h-96 skeleton rounded-xl" aria-busy="true" /></OpportunitiesShell>;
    }
    if (!profile.data) {
        return (
            <OpportunitiesShell activeSection="profile">
                <div role="alert" className="surface p-6 text-sm text-red-700">{getErrorMessage(profile.error)}</div>
            </OpportunitiesShell>
        );
    }
    return <ProfessionalProfileView profile={profile.data} cvs={cvs.data ?? []} cvsLoading={cvs.isLoading} />;
}

function ProfessionalProfileView({ profile, cvs, cvsLoading }: { profile: Profile; cvs: StoredCv[]; cvsLoading: boolean }) {
    const queryClient = useQueryClient();
    const [availabilityError, setAvailabilityError] = useState<string | null>(null);
    const base = profileCompletion(profile);
    const steps = [...base.steps, { key: "cv", label: "Ajouter un CV", done: cvs.length > 0 }];
    const percent = Math.round((steps.filter((s) => s.done).length / steps.length) * 100);
    const name = profile.user.display_name;

    const toggleAvailability = async () => {
        setAvailabilityError(null);
        try {
            const updated = await updateMyProfile({ open_to_opportunities: !profile.open_to_opportunities });
            queryClient.setQueryData(profileKeys.me(), updated);
        } catch (err) {
            setAvailabilityError(getErrorMessage(err));
        }
    };

    return (
        <OpportunitiesShell activeSection="profile">
            <div className="space-y-5">
                {percent < 100 && (
                    <section className="surface p-5">
                        <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-900">Dossier de candidature complété à {percent} %</span>
                            <span className="text-slate-500">Un dossier complet rassure les recruteurs</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Complétion du dossier">
                            <div className="h-full rounded-full bg-blue-700" style={{ width: `${percent}%` }} />
                        </div>
                        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                            {steps.map((step) => (
                                <li key={step.key} className={`inline-flex items-center gap-1.5 ${step.done ? "text-slate-400 line-through" : "text-slate-700"}`}>
                                    {step.done ? <CheckCircle2 className="size-3.5 text-emerald-500" /> : <Circle className="size-3.5 text-slate-300" />} {step.label}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="space-y-5 lg:col-span-8">
                        <section className="surface p-6">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="flex items-start gap-4">
                                    <ProfileAvatar name={name} src={profile.avatar} size="lg" />
                                    <div>
                                        <h1 className="font-display text-2xl font-bold text-slate-900">{name}</h1>
                                        <p className="mt-0.5 text-sm font-medium text-slate-700">{profile.headline || "Ajoutez un titre (ex. Développeuse backend Python)"}</p>
                                        <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-slate-500">
                                            {profile.location && <span className="inline-flex items-center gap-1"><MapPin className="size-3" aria-hidden="true" />{profile.location}</span>}
                                            {profile.company && <span className="inline-flex items-center gap-1"><Building2 className="size-3" aria-hidden="true" />{profile.company}</span>}
                                        </p>
                                    </div>
                                </div>
                                {editLink}
                            </div>
                            {profile.bio && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">{profile.bio}</p>}
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3.5">
                                <div>
                                    <p className="text-xs font-semibold text-slate-900">Ouvert aux opportunités</p>
                                    <p className="text-[11px] text-slate-500">Affiche un badge « Disponible » sur votre profil public.</p>
                                </div>
                                <button type="button" role="switch" aria-checked={Boolean(profile.open_to_opportunities)} onClick={toggleAvailability}
                                    aria-label="Ouvert aux opportunités"
                                    className={`relative h-6 w-11 rounded-full transition-colors ${profile.open_to_opportunities ? "bg-emerald-500" : "bg-slate-300"}`}>
                                    <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${profile.open_to_opportunities ? "left-5.5" : "left-0.5"}`} />
                                </button>
                            </div>
                            {availabilityError && <p role="alert" className="mt-2 text-xs text-red-600">{availabilityError}</p>}
                        </section>

                        <Section title="Compétences" icon={Star} action={editLink}>
                            {profile.skills.length === 0 ? <p className="text-sm text-slate-500">Aucune compétence renseignée.</p> : (
                                <div className="flex flex-wrap gap-1.5">
                                    {profile.skills.map((s) => (
                                        <span key={s.id} className="rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-800">
                                            {s.technology.name}<span className="text-blue-600/70"> · {s.level_label}</span>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </Section>

                        <Section title="Expériences" icon={Briefcase} action={editLink}>
                            {profile.experiences.length === 0 ? <p className="text-sm text-slate-500">Aucune expérience renseignée.</p> : (
                                <ol className="space-y-4">
                                    {profile.experiences.map((e) => (
                                        <li key={e.id} className="border-l-2 border-blue-100 pl-4">
                                            <p className="text-sm font-bold text-slate-900">{e.title}</p>
                                            <p className="text-xs text-slate-600">{e.company}{e.location ? ` · ${e.location}` : ""} · {period(e.start_date, e.end_date)}</p>
                                            {e.description && <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">{e.description}</p>}
                                        </li>
                                    ))}
                                </ol>
                            )}
                        </Section>

                        <Section title="Formation" icon={GraduationCap} action={editLink}>
                            {profile.educations.length === 0 ? <p className="text-sm text-slate-500">Aucune formation renseignée.</p> : (
                                <ul className="space-y-3">
                                    {profile.educations.map((e) => (
                                        <li key={e.id}>
                                            <p className="text-sm font-bold text-slate-900">{e.degree}{e.field_of_study ? `, ${e.field_of_study}` : ""}</p>
                                            <p className="text-xs text-slate-600">{e.school} · {e.start_year}{e.end_year ? ` – ${e.end_year}` : ""}</p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Section>
                    </div>

                    <aside className="space-y-5 lg:col-span-4">
                        <CvManager cvs={cvs} loading={cvsLoading}
                            onChanged={() => void queryClient.invalidateQueries({ queryKey: applicationKeys.cvs() })} />

                        <Section title="Liens" icon={ExternalLink} action={editLink}>
                            {profile.links.length === 0 ? <p className="text-sm text-slate-500">GitHub, portfolio, site…</p> : (
                                <ul className="space-y-1.5">
                                    {profile.links.map((l) => (
                                        <li key={l.id}>
                                            <a href={l.url} target="_blank" rel="noopener noreferrer" className="break-all text-xs font-medium text-blue-700 hover:underline">
                                                {l.label || l.url}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Section>

                        <p className="px-1 text-[11px] leading-relaxed text-slate-500">
                            Les recruteurs voient votre profil public et, pour chaque candidature, les documents que vous leur envoyez.
                            Vos CV enregistrés restent privés tant que vous ne les joignez pas à une candidature.
                        </p>
                    </aside>
                </div>
            </div>
        </OpportunitiesShell>
    );
}

function CvManager({ cvs, loading, onChanged }: { cvs: StoredCv[]; loading: boolean; onChanged: () => void }) {
    const confirm = useConfirm();
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const run = async (action: () => Promise<unknown>) => {
        setBusy(true);
        setError(null);
        try {
            await action();
            onChanged();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    const upload = (file: File | undefined) => {
        if (!file) return;
        const problem = pdfProblem(file);
        if (problem) { setError(problem); return; }
        void run(() => uploadCv(file));
    };

    return (
        <Section title={`Mes CV (${cvs.length}/${MAX_STORED_CVS})`} icon={FileText}>
            {error && <p role="alert" className="mb-3 flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"><AlertCircle className="size-3.5 shrink-0" /> {error}</p>}
            {loading ? <div className="h-16 skeleton rounded-lg" /> : cvs.length === 0 ? (
                <p className="text-sm text-slate-500">Ajoutez votre CV pour postuler en un clic.</p>
            ) : (
                <ul className="space-y-2">
                    {cvs.map((cv) => (
                        <li key={cv.id} className="rounded-xl border border-slate-200 p-3">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="truncate text-xs font-semibold text-slate-900" title={cv.name}>{cv.name}</p>
                                    <p className="text-[11px] text-slate-500">{formatSize(cv.size)} · ajouté le {formatDate(cv.created_at)}</p>
                                </div>
                                {cv.is_default && <span className="shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">Principal</span>}
                            </div>
                            <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-semibold">
                                <a href={cv.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-blue-700 hover:underline">
                                    <Download className="size-3" aria-hidden="true" /> Ouvrir
                                </a>
                                {!cv.is_default && (
                                    <button type="button" disabled={busy} onClick={() => run(() => updateCv(cv.id, { is_default: true }))} className="text-slate-600 hover:text-slate-900">
                                        Définir comme principal
                                    </button>
                                )}
                                <button type="button" disabled={busy} aria-label={`Supprimer ${cv.name}`}
                                    onClick={async () => { if (await confirm({ title: `Supprimer « ${cv.name} » ?`, description: "Les candidatures déjà envoyées gardent leur copie.", confirmLabel: "Supprimer", destructive: true })) void run(() => deleteCv(cv.id)); }}
                                    className="inline-flex items-center gap-1 text-slate-500 hover:text-red-700">
                                    <Trash2 className="size-3" aria-hidden="true" /> Supprimer
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            {cvs.length < MAX_STORED_CVS && (
                <>
                    <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" aria-label="Ajouter un CV (PDF)"
                        onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
                    <button type="button" disabled={busy} onClick={() => input.current?.click()}
                        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 disabled:opacity-60">
                        <Upload className="size-3.5" aria-hidden="true" /> {busy ? "Envoi…" : "Ajouter un CV (PDF, 5 Mo)"}
                    </button>
                </>
            )}
        </Section>
    );
}
