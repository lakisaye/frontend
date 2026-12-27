"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    AlertCircle, Calendar, ExternalLink, FileText, Kanban, Paperclip, Plus, Save, Search, Table, Trash2,
} from "lucide-react";

import { OptionSelect } from "@/components/shared/OptionSelect";
import { PageHeaderCard } from "@/components/shared/Card";
import { DiscussionButton } from "@/features/messaging/components/DiscussionButton";
import { ProfileAvatar } from "@/features/profiles/components/ProfileAvatar";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { APPLICATION_STAGES, INTERVIEW_KINDS, STAGE_BADGE, formatDate, formatDateTime, formatSize } from "../constants";
import { useDebounced } from "../hooks";
import { applicationKeys, jobKeys, jobsQuery, receivedApplicationsQuery } from "../queries";
import {
    cancelInterview, moveApplication, saveApplicationNotes, scheduleInterview,
} from "../services/applications-service";
import type { ApplicationStage, InterviewKind, ReceivedApplication } from "../types";
import { ApplicationTimeline, InterviewNotice } from "./Activities";
import { Modal } from "./Modal";

/** Un autre recruteur est passé avant : le tableau se relit. */
function useReread() {
    const queryClient = useQueryClient();
    return () => void queryClient.invalidateQueries({ queryKey: applicationKeys.receivedLists() });
}

/** Applique une candidature mise à jour à toutes les listes du tableau. */
function useReplace() {
    const queryClient = useQueryClient();
    return (next: ReceivedApplication) => {
        queryClient.setQueriesData<ReceivedApplication[]>({ queryKey: applicationKeys.receivedLists() },
            (list) => list?.map((a) => (a.id === next.id ? next : a)));
        void queryClient.invalidateQueries({ queryKey: applicationKeys.receivedLists(), refetchType: "none" });
        void queryClient.invalidateQueries({ queryKey: jobKeys.all, refetchType: "none" });
    };
}

function StageSelect({ application, onMoved, className = "" }: {
    application: ReceivedApplication;
    onMoved: (next: ReceivedApplication) => void;
    className?: string;
}) {
    const [busy, setBusy] = useState(false);
    const reread = useReread();
    return (
        <OptionSelect aria-label={`Étape de ${application.candidate.display_name}`} value={application.stage} disabled={busy}
            onValueChange={async (v) => {
                setBusy(true);
                try {
                    onMoved(await moveApplication(application, v as ApplicationStage));
                } catch (err) {
                    reread();
                    window.alert(getErrorMessage(err));
                } finally {
                    setBusy(false);
                }
            }}
            className={`rounded-lg border px-2 py-1 text-[11px] font-semibold disabled:opacity-60 ${STAGE_BADGE[application.stage]} ${className}`}>
            {APPLICATION_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </OptionSelect>
    );
}

/** Tableau de recrutement (/activites/recrutement) : candidatures reçues sur mes offres. */
export function RecruitmentBoard() {
    const params = useSearchParams();
    const router = useRouter();
    const replace = useReplace();
    const [jobId, setJobId] = useState(params.get("offre") ?? "");
    const [view, setView] = useState<"kanban" | "table">("kanban");
    const [search, setSearch] = useState("");
    const [openId, setOpenId] = useState<string | null>(params.get("candidature"));
    const [interviewFor, setInterviewFor] = useState<ReceivedApplication | null>(null);

    const debounced = useDebounced(search.trim());
    const jobs = useInfiniteQuery(jobsQuery({ mine: true }));
    const managedJobs = jobs.data?.pages.flatMap((p) => p.results) ?? [];
    const list = useQuery(receivedApplicationsQuery({ job: jobId || undefined, search: debounced || undefined }));
    const applications = list.data ?? [];
    const open = applications.find((a) => a.id === openId) ?? null;
    const count = (stage: ApplicationStage) => applications.filter((a) => a.stage === stage).length;

    const closeSheet = () => {
        setOpenId(null);
        if (params.get("candidature")) router.replace("/activites/recrutement");
    };

    if (!jobs.isLoading && managedJobs.length === 0) {
        return (
            <>
                <div className="surface mx-auto max-w-xl p-8 text-center">
                    <p className="font-display text-lg font-bold text-slate-900">Aucune offre à suivre</p>
                    <p className="mt-1 text-sm text-slate-600">
                        Le tableau de recrutement rassemble les candidatures reçues sur les offres des organisations que vous gérez.
                    </p>
                    <Link href="/opportunites/emplois/nouvelle" className="mt-4 inline-flex rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                        Publier une offre
                    </Link>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="space-y-5">
                <PageHeaderCard eyebrow="Suivi des candidats" title="Tableau de recrutement"
                    description="Faites évoluer vos candidats d’une étape à l’autre, consultez leurs dossiers et programmez vos entretiens. Chaque changement d’étape prévient le candidat."
                    actions={
                        <Link href="/opportunites/emplois/nouvelle" className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                            <Plus className="size-3.5" aria-hidden="true" /> Nouvelle offre
                        </Link>
                    } />

                <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {[
                        { label: "Candidatures", value: applications.length },
                        { label: "Présélections", value: count("shortlisted") },
                        { label: "Tests techniques", value: count("test") },
                        { label: "Entretiens", value: count("interview") },
                        { label: "Sélection finale", value: count("final") },
                        { label: "Offres ouvertes", value: managedJobs.filter((j) => j.is_open).length },
                    ].map((kpi) => (
                        <div key={kpi.label} className="surface p-4">
                            <p className="text-xs text-slate-500">{kpi.label}</p>
                            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">{kpi.value}</p>
                        </div>
                    ))}
                </section>

                <div className="surface flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                        <OptionSelect aria-label="Filtrer par offre" value={jobId} onValueChange={(v) => setJobId(v)}
                            className="max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none">
                            <option value="">Toutes mes offres</option>
                            {managedJobs.map((j) => (
                                <option key={j.id} value={j.id}>{j.title} ({j.applications_count ?? 0})</option>
                            ))}
                        </OptionSelect>
                        <div className="relative min-w-48 flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un candidat…"
                                aria-label="Rechercher un candidat"
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:border-blue-600 focus:bg-white focus:outline-none" />
                        </div>
                    </div>
                    <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="Affichage">
                        {([["kanban", "Colonnes", Kanban], ["table", "Tableau", Table]] as const).map(([value, text, Icon]) => (
                            <button key={value} type="button" aria-pressed={view === value} onClick={() => setView(value)}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${view === value ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}>
                                <Icon className="size-3.5" aria-hidden="true" /> {text}
                            </button>
                        ))}
                    </div>
                </div>

                {list.error && (
                    <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
                        <AlertCircle className="size-4 shrink-0" /> {getErrorMessage(list.error)}
                    </div>
                )}

                {list.isLoading ? (
                    <div className="h-72 skeleton rounded-xl" aria-busy="true" />
                ) : view === "kanban" ? (
                    <div className={`grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-6 ${list.isPlaceholderData ? "opacity-60" : ""}`}>
                        {APPLICATION_STAGES.map((stage) => {
                            const items = applications.filter((a) => a.stage === stage.value);
                            return (
                                <div key={stage.value} className="flex flex-col rounded-2xl bg-slate-100/80 p-2.5">
                                    <div className="flex items-center justify-between px-1 pb-2">
                                        <h2 className="text-xs font-bold text-slate-900">{stage.column}</h2>
                                        <span className="font-mono text-xs font-bold text-slate-600 tabular-nums">{items.length}</span>
                                    </div>
                                    <div className="space-y-2">
                                        {items.length === 0 ? (
                                            <p className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-4 text-center text-[11px] text-slate-400">Aucun candidat</p>
                                        ) : items.map((a) => (
                                            <article key={a.id} className="surface p-3">
                                                <button type="button" onClick={() => setOpenId(a.id)} className="flex w-full items-start gap-2 text-left">
                                                    <ProfileAvatar name={a.candidate.display_name} src={a.candidate.avatar} size="sm" />
                                                    <span className="min-w-0">
                                                        <span className="block truncate text-xs font-bold text-slate-900 hover:text-blue-700">{a.candidate.display_name}</span>
                                                        <span className="block truncate text-[11px] text-slate-500">{a.candidate.headline || `@${a.candidate.username}`}</span>
                                                    </span>
                                                </button>
                                                {!jobId && <p className="mt-2 line-clamp-1 text-[11px] font-medium text-slate-600">{a.job.title}</p>}
                                                {a.interview && (
                                                    <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                                                        <Calendar className="size-3" aria-hidden="true" /> {formatDate(a.interview.scheduled_at)}
                                                    </p>
                                                )}
                                                <div className="mt-2.5 space-y-1.5 border-t border-slate-100 pt-2">
                                                    <StageSelect application={a} onMoved={replace} className="w-full" />
                                                    <div className="flex items-center justify-between">
                                                        <button type="button" onClick={() => setOpenId(a.id)} className="text-[11px] font-semibold text-blue-700 hover:underline">Dossier</button>
                                                        <button type="button" onClick={() => setInterviewFor(a)} className="text-[11px] font-semibold text-slate-600 hover:text-slate-900">Entretien</button>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="surface overflow-x-auto">
                        <table className="w-full text-left text-xs max-md:block">
                            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 max-md:hidden">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Candidat</th>
                                    <th className="px-4 py-3 font-semibold">Poste</th>
                                    <th className="px-4 py-3 font-semibold">Reçue le</th>
                                    <th className="px-4 py-3 font-semibold">Étape</th>
                                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 max-md:block">
                                {applications.length === 0 && (
                                    <tr className="max-md:block"><td colSpan={5} className="px-4 py-8 text-center text-slate-500 max-md:block">Aucune candidature pour le moment.</td></tr>
                                )}
                                {applications.map((a) => (
                                    <tr key={a.id} className="hover:bg-slate-50 max-md:grid max-md:grid-cols-2 max-md:items-center max-md:gap-x-3 max-md:gap-y-2 max-md:px-4 max-md:py-3">
                                        <td className="px-4 py-3 max-md:col-span-2 max-md:p-0">
                                            <div className="flex items-center gap-2.5">
                                                <ProfileAvatar name={a.candidate.display_name} src={a.candidate.avatar} size="sm" />
                                                <div>
                                                    <p className="font-bold text-slate-900">{a.candidate.display_name}</p>
                                                    <p className="text-[11px] text-slate-500">{a.candidate.headline}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 font-medium text-slate-700 max-md:col-span-2 max-md:p-0"><span className="text-slate-500 md:hidden">Poste : </span>{a.job.title}</td>
                                        <td className="px-4 py-3 font-mono text-slate-500 tabular-nums max-md:p-0"><span className="font-sans md:hidden">Reçue le </span>{formatDate(a.created_at)}</td>
                                        <td className="px-4 py-3 max-md:p-0 max-md:justify-self-end"><StageSelect application={a} onMoved={replace} /></td>
                                        <td className="px-4 py-3 text-right max-md:col-span-2 max-md:p-0">
                                            <div className="inline-flex gap-2 max-md:grid max-md:w-full max-md:grid-cols-2">
                                                <button type="button" onClick={() => setOpenId(a.id)} className="rounded-lg border border-slate-200 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100 max-md:min-h-10">Dossier</button>
                                                <button type="button" onClick={() => setInterviewFor(a)} className="rounded-lg bg-blue-700 px-2.5 py-1 font-semibold text-white hover:bg-blue-800 max-md:min-h-10">Entretien</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {open && <CandidateSheet key={open.id} application={open} onClose={closeSheet} onChanged={replace} onInterview={() => setInterviewFor(open)} />}
            {interviewFor && <InterviewDialog application={interviewFor} onClose={() => setInterviewFor(null)} onSaved={(next) => { replace(next); setInterviewFor(null); }} />}
        </>
    );
}

function CandidateSheet({ application, onClose, onChanged, onInterview }: {
    application: ReceivedApplication;
    onClose: () => void;
    onChanged: (next: ReceivedApplication) => void;
    onInterview: () => void;
}) {
    const { candidate } = application;
    // Étape choisie mais pas encore appliquée ; sinon l'étape réelle (qui peut changer, ex. entretien programmé).
    const [draftStage, setDraftStage] = useState<ApplicationStage | null>(null);
    const stage = draftStage ?? application.stage;
    const [message, setMessage] = useState("");
    const [notes, setNotes] = useState(application.notes);
    // Les notes d'où je suis parti : si un collègue les change entre-temps, les siennes ne sont pas écrasées.
    const [notesSeen, setNotesSeen] = useState(application.notes_updated_at);
    const notesCrossed = application.notes_updated_at !== notesSeen;
    const reread = useReread();
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [savedNotes, setSavedNotes] = useState(false);

    const run = async (key: string, action: () => Promise<ReceivedApplication>) => {
        setBusy(key);
        setError(null);
        try {
            const next = await action();
            onChanged(next);
            return next;
        } catch (err) {
            reread();
            setError(getErrorMessage(err));
            return null;
        } finally {
            setBusy(null);
        }
    };

    return (
        <Modal side width="max-w-xl" onClose={onClose} subtitle={application.job.title}
            title={<span className="flex items-center gap-3"><ProfileAvatar name={candidate.display_name} src={candidate.avatar} size="md" />{candidate.display_name}</span>}>
            <div className="mt-4 space-y-5 text-xs">
                <p className="text-slate-600">
                    {[candidate.headline, candidate.location, candidate.experience_label].filter(Boolean).join(" · ") || `@${candidate.username}`}
                    {" · "}<Link href={candidate.profile_url} target="_blank" className="font-semibold text-blue-700 hover:underline">Voir le profil</Link>
                </p>

                {error && <p role="alert" className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-red-700"><AlertCircle className="size-3.5" /> {error}</p>}

                <div className="space-y-2 rounded-xl bg-slate-50 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-slate-600">
                            Étape
                            <OptionSelect value={stage} onValueChange={(v) => setDraftStage(v as ApplicationStage)}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-900">
                                {APPLICATION_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                            </OptionSelect>
                        </label>
                        <DiscussionButton kind="application" target={application.id} className="rounded-xl px-3 py-1.5">Écrire au candidat</DiscussionButton>
                        <button type="button" onClick={onInterview}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3 py-1.5 font-semibold text-white hover:bg-blue-800">
                            <Calendar className="size-3.5" aria-hidden="true" /> {application.interview ? "Modifier l’entretien" : "Programmer un entretien"}
                        </button>
                    </div>
                    {(stage !== application.stage || message) && (
                        <>
                            <textarea rows={2} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500}
                                aria-label="Message au candidat" placeholder="Message au candidat (facultatif) : il le verra dans le suivi de sa candidature."
                                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 focus:border-blue-600 focus:outline-none" />
                            <button type="button" disabled={busy !== null}
                                onClick={async () => { if (await run("stage", () => moveApplication(application, stage, message))) { setMessage(""); setDraftStage(null); } }}
                                className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
                                {busy === "stage" ? "Envoi…" : "Appliquer et prévenir le candidat"}
                            </button>
                        </>
                    )}
                </div>

                {application.interview && (
                    <div className="space-y-2">
                        <InterviewNotice interview={application.interview} />
                        <button type="button" disabled={busy !== null} onClick={() => run("cancel", () => cancelInterview(application.id))}
                            className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-red-700">
                            <Trash2 className="size-3.5" aria-hidden="true" /> Annuler l’entretien
                        </button>
                    </div>
                )}

                {candidate.skills.length > 0 && (
                    <div>
                        <p className="font-bold text-slate-900">Compétences du profil</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {candidate.skills.map((s) => <span key={s} className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">{s}</span>)}
                        </div>
                    </div>
                )}

                <div>
                    <p className="font-bold text-slate-900">Documents</p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                        {application.cv_url ? (
                            <a href={application.cv_url} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-blue-700 hover:bg-slate-50">
                                <FileText className="size-3.5" aria-hidden="true" /> {application.cv_name} ({formatSize(application.cv_size)})
                            </a>
                        ) : <span className="text-slate-500">Pas de CV joint.</span>}
                        {application.attachments.map((f) => (
                            <a key={f.id} href={f.url} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50">
                                <Paperclip className="size-3.5" aria-hidden="true" /> {f.name}
                            </a>
                        ))}
                        {application.portfolio_url && (
                            <a href={application.portfolio_url} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50">
                                <ExternalLink className="size-3.5" aria-hidden="true" /> Portfolio
                            </a>
                        )}
                    </div>
                </div>

                <div>
                    <p className="font-bold text-slate-900">Lettre de motivation</p>
                    <p className="mt-1.5 whitespace-pre-line rounded-xl bg-slate-50 p-3 leading-relaxed text-slate-700">{application.cover_letter || "Aucune lettre jointe."}</p>
                </div>

                {application.answers.length > 0 && (
                    <div className="space-y-2">
                        <p className="font-bold text-slate-900">Réponses aux questions</p>
                        {application.answers.map((a) => (
                            <div key={a.question}>
                                <p className="font-semibold text-slate-800">{a.question}</p>
                                <p className="mt-0.5 whitespace-pre-line text-slate-700">{a.answer}</p>
                            </div>
                        ))}
                    </div>
                )}

                <div>
                    <label className="block font-bold text-slate-900">
                        Notes privées des recruteurs
                        <textarea rows={4} value={notes} onChange={(e) => { setNotes(e.target.value); setSavedNotes(false); }} maxLength={5000}
                            placeholder="Observations, impressions d’entretien… Jamais visibles par le candidat."
                            className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 font-normal focus:border-blue-600 focus:outline-none" />
                    </label>
                    {notesCrossed && (
                        <div role="status" className="mt-1.5 space-y-1.5 rounded-xl bg-amber-50 p-3 text-amber-900">
                            <p className="font-semibold">Entre-temps, {application.notes_updated_by ?? "un recruteur"} a écrit :</p>
                            <p className="whitespace-pre-line">{application.notes || "(notes effacées)"}</p>
                            <button type="button" className="font-semibold underline"
                                onClick={() => { setNotes([application.notes, notes].filter(Boolean).join("\n")); setNotesSeen(application.notes_updated_at); }}>
                                Réunir les deux
                            </button>
                        </div>
                    )}
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500">
                            {application.notes_updated_at && `Modifiées par ${application.notes_updated_by ?? "un recruteur"} le ${formatDate(application.notes_updated_at)}`}
                        </span>
                        <button type="button" disabled={busy !== null || notesCrossed || notes === application.notes}
                            onClick={async () => {
                                const next = await run("notes", () => saveApplicationNotes(application.id, notes, notesSeen));
                                if (next) { setNotesSeen(next.notes_updated_at); setSavedNotes(true); }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50">
                            <Save className="size-3.5" aria-hidden="true" /> {savedNotes ? "Enregistrées" : "Enregistrer les notes"}
                        </button>
                    </div>
                </div>

                <div>
                    <p className="font-bold text-slate-900">Historique</p>
                    <ApplicationTimeline application={application} />
                </div>
            </div>
        </Modal>
    );
}

function InterviewDialog({ application, onClose, onSaved }: {
    application: ReceivedApplication;
    onClose: () => void;
    onSaved: (next: ReceivedApplication) => void;
}) {
    // L'entretien affiché à l'ouverture : le serveur refuse si un autre recruteur l'a changé depuis.
    const [current] = useState(application.interview);
    const reread = useReread();
    const initial = current ? new Date(current.scheduled_at) : null;
    const pad = (n: number) => String(n).padStart(2, "0");
    const [date, setDate] = useState(initial ? `${initial.getFullYear()}-${pad(initial.getMonth() + 1)}-${pad(initial.getDate())}` : "");
    const [time, setTime] = useState(initial ? `${pad(initial.getHours())}:${pad(initial.getMinutes())}` : "10:00");
    const [kind, setKind] = useState<InterviewKind>(current?.kind ?? "video");
    const [location, setLocation] = useState(current?.location ?? "");
    const [instructions, setInstructions] = useState(current?.instructions ?? "");
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const today = new Date();
    const min = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
            const scheduledAt = new Date(`${date}T${time}`).toISOString();
            onSaved(await scheduleInterview(application.id, { scheduled_at: scheduledAt, kind, location, instructions, seen_at: current?.updated_at ?? null }));
        } catch (err) {
            reread();
            const body = isApiError(err) ? (err.data as Record<string, string[]> | null) : null;
            setError(body?.scheduled_at?.[0] ?? body?.location?.[0] ?? getErrorMessage(err));
            setBusy(false);
        }
    };

    const field = "mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none";
    return (
        <Modal width="max-w-lg" onClose={onClose} title={`${current ? "Modifier" : "Programmer"} un entretien`} subtitle={application.candidate.display_name}>
            <form onSubmit={submit} className="mt-4 space-y-4">
                {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
                <div className="grid grid-cols-2 gap-3">
                    <label className="block text-xs font-semibold text-slate-700">Date *
                        <input type="date" required min={min} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
                    </label>
                    <label className="block text-xs font-semibold text-slate-700">Heure *
                        <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={field} />
                    </label>
                </div>
                <label className="block text-xs font-semibold text-slate-700">Type d’entretien
                    <OptionSelect value={kind} onValueChange={(v) => setKind(v as InterviewKind)} className={`${field} bg-white`}>
                        {INTERVIEW_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
                    </OptionSelect>
                </label>
                <label className="block text-xs font-semibold text-slate-700">Lieu ou lien de connexion *
                    <input required value={location} onChange={(e) => setLocation(e.target.value)} maxLength={300}
                        placeholder={kind === "onsite" ? "Adresse des bureaux" : "https://meet…"} className={field} />
                </label>
                <label className="block text-xs font-semibold text-slate-700">Instructions pour le candidat
                    <textarea rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={1000} className={field} />
                </label>
                <p className="text-[11px] text-slate-500">
                    Heure de votre appareil{date && time ? ` : ${formatDateTime(new Date(`${date}T${time}`).toISOString())}` : ""}. Le candidat est prévenu par notification.
                </p>
                <div className="flex justify-end gap-2 pt-1">
                    <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Annuler</button>
                    <button type="submit" disabled={busy} className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                        {busy ? "Enregistrement…" : "Confirmer l’entretien"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
