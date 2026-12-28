"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, FileText, Paperclip, Send, Trash2, Upload } from "lucide-react";

import { OptionSelect } from "@/components/shared/OptionSelect";
import { Checkbox } from "@/components/ui/checkbox";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { MAX_ATTACHMENTS, formatSize, pdfProblem } from "../constants";
import { applicationKeys, cvsQuery, jobKeys, jobQuery } from "../queries";
import { applyToJob } from "../services/applications-service";
import type { Job } from "../types";
import { Modal } from "./Modal";

type Step = "form" | "preview" | "sent";

const input = "mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none aria-invalid:border-red-400";

/** Postuler à une offre : formulaire, aperçu puis confirmation (modale de la maquette). */
export function ApplyDialog({ job, onClose }: { job: Job; onClose: () => void }) {
    const queryClient = useQueryClient();
    const cvs = useQuery(cvsQuery());
    const savedCvs = cvs.data ?? [];
    const [step, setStep] = useState<Step>("form");
    const [mode, setMode] = useState<"saved" | "upload" | null>(null);
    const [cvId, setCvId] = useState<string | null>(null);
    const [cvFile, setCvFile] = useState<File | null>(null);
    const [saveCv, setSaveCv] = useState(true);
    const [coverLetter, setCoverLetter] = useState("");
    const [portfolioUrl, setPortfolioUrl] = useState("");
    const [answers, setAnswers] = useState<string[]>(() => job.questions.map(() => ""));
    const [attachments, setAttachments] = useState<File[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [sending, setSending] = useState(false);

    // Par défaut : le CV principal s'il existe, sinon l'envoi d'un fichier.
    const cvMode = mode ?? (savedCvs.length > 0 ? "saved" : "upload");
    const selectedCv = savedCvs.find((cv) => cv.id === cvId) ?? savedCvs.find((cv) => cv.is_default) ?? savedCvs[0];
    const cvLabel = cvMode === "saved" ? selectedCv?.name : cvFile?.name;

    const check = () => {
        const found: Record<string, string> = {};
        if (job.require_cv && !cvLabel) found.cv = "Le CV est demandé pour cette offre.";
        if (cvMode === "upload" && cvFile) {
            const problem = pdfProblem(cvFile);
            if (problem) found.cv = problem;
        }
        if (job.require_cover_letter && coverLetter.trim().length < 30) found.cover_letter = "Écrivez au moins 30 caractères.";
        if (job.require_portfolio && !portfolioUrl.trim()) found.portfolio_url = "Le lien vers votre portfolio est demandé.";
        if (portfolioUrl.trim() && !/^https?:\/\/\S+\.\S+/.test(portfolioUrl.trim())) found.portfolio_url = "Adresse invalide (https://…).";
        if (answers.some((a) => !a.trim())) found.answers = "Répondez à toutes les questions du recruteur.";
        const badFile = attachments.map(pdfProblem).find(Boolean);
        if (badFile) found.attachments = badFile;
        setErrors(found);
        return Object.keys(found).length === 0;
    };

    // L'offre telle que lue à l'ouverture : on ne répond pas à des conditions changées entre-temps.
    const [version, setVersion] = useState(job.updated_at);

    const send = async () => {
        setSending(true);
        try {
            await applyToJob(job.id, {
                cvId: cvMode === "saved" ? selectedCv?.id : undefined,
                cvFile: cvMode === "upload" ? cvFile : null,
                saveCv, coverLetter, portfolioUrl, answers, attachments, version,
            });
            setStep("sent");
            void queryClient.invalidateQueries({ queryKey: jobKeys.detail(job.id) });
            void queryClient.invalidateQueries({ queryKey: jobKeys.lists() });
            void queryClient.invalidateQueries({ queryKey: applicationKeys.all });
        } catch (err) {
            const body = isApiError(err) && err.status === 400 ? (err.data as Record<string, string[] | string> | null) : null;
            const found: Record<string, string> = {};
            for (const [key, value] of Object.entries(body ?? {})) found[key === "cv_id" ? "cv" : key] = Array.isArray(value) ? value[0] : String(value);
            setErrors(Object.keys(found).length ? found : { detail: getErrorMessage(err) });
            setStep("form");
            // Offre modifiée : elle se relit derrière le message, et l'envoi suivant porte sur cette version.
            const fresh = await queryClient.fetchQuery({ ...jobQuery(job.id), staleTime: 0 }).catch(() => null);
            if (fresh && fresh.updated_at !== version) {
                setVersion(fresh.updated_at);
                // Une réponse ne passe jamais sous une autre question.
                setAnswers(fresh.questions.map((question) => answers[job.questions.indexOf(question)] ?? ""));
            }
        } finally {
            setSending(false);
        }
    };

    const addAttachments = (files: FileList | null) => {
        if (!files) return;
        setAttachments((current) => [...current, ...Array.from(files)].slice(0, MAX_ATTACHMENTS));
    };

    return (
        <Modal onClose={onClose} title={step === "sent" ? "Candidature envoyée" : `Postuler : ${job.title}`}
            subtitle={`${job.organization.name} · ${job.contract_label}`}>
            {step === "sent" ? (
                <div className="py-6 text-center">
                    <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <CheckCircle2 className="size-6" aria-hidden="true" />
                    </span>
                    <p className="mt-3 font-display text-base font-bold text-slate-900">Votre candidature est entre les mains de {job.organization.name}</p>
                    <p className="mt-1 text-sm text-slate-600">Vous serez prévenu à chaque étape : présélection, test, entretien, décision.</p>
                    <div className="mt-5 flex justify-center gap-2">
                        <Link href="/activites/candidatures" className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                            Suivre mes candidatures
                        </Link>
                        <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            Fermer
                        </button>
                    </div>
                </div>
            ) : step === "preview" ? (
                <div className="mt-4 space-y-4 text-sm">
                    <dl className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                        <div><dt className="inline font-semibold text-slate-900">CV : </dt><dd className="inline font-mono">{cvLabel ?? "Aucun"}</dd></div>
                        {portfolioUrl.trim() && <div><dt className="inline font-semibold text-slate-900">Portfolio : </dt><dd className="inline">{portfolioUrl.trim()}</dd></div>}
                        {attachments.length > 0 && <div><dt className="inline font-semibold text-slate-900">Documents : </dt><dd className="inline">{attachments.map((f) => f.name).join(", ")}</dd></div>}
                        {coverLetter.trim() && (
                            <div><dt className="font-semibold text-slate-900">Lettre de motivation</dt><dd className="mt-1 whitespace-pre-line text-slate-700">{coverLetter.trim()}</dd></div>
                        )}
                        {job.questions.map((q, i) => (
                            <div key={`${i}-${q}`}><dt className="font-semibold text-slate-900">{q}</dt><dd className="mt-0.5 whitespace-pre-line text-slate-700">{answers[i]}</dd></div>
                        ))}
                    </dl>
                    <p className="text-xs text-slate-500">
                        Seuls les recruteurs de {job.organization.name} verront ces documents. Vous pourrez retirer votre candidature tant qu’aucune décision n’est prise.
                    </p>
                    <div className="flex justify-between gap-2 border-t border-slate-100 pt-4">
                        <button type="button" onClick={() => setStep("form")} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            <ArrowLeft className="size-3.5" aria-hidden="true" /> Modifier
                        </button>
                        <button type="button" onClick={send} disabled={sending}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                            <Send className="size-3.5" aria-hidden="true" /> {sending ? "Envoi…" : "Envoyer ma candidature"}
                        </button>
                    </div>
                </div>
            ) : (
                <div className="mt-4 space-y-4">
                    {errors.detail && (
                        <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-700">
                            <AlertCircle className="size-4 shrink-0" /> {errors.detail}
                        </div>
                    )}

                    <fieldset>
                        <legend className="text-xs font-semibold text-slate-800">Curriculum vitae (PDF) {job.require_cv ? "*" : "(facultatif)"}</legend>
                        {savedCvs.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Origine du CV">
                                {([["saved", "Un CV enregistré", FileText], ["upload", "Envoyer un nouveau CV", Upload]] as const).map(([value, text, Icon]) => (
                                    <button key={value} type="button" aria-pressed={cvMode === value} onClick={() => setMode(value)}
                                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${cvMode === value ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>
                                        <Icon className="size-3.5" aria-hidden="true" /> {text}
                                    </button>
                                ))}
                            </div>
                        )}
                        {cvMode === "saved" && selectedCv ? (
                            <OptionSelect aria-label="CV enregistré" value={selectedCv.id} onValueChange={(v) => setCvId(v)} className={`${input} bg-slate-50`}>
                                {savedCvs.map((cv) => (
                                    <option key={cv.id} value={cv.id}>{cv.name} ({formatSize(cv.size)}){cv.is_default ? " · principal" : ""}</option>
                                ))}
                            </OptionSelect>
                        ) : (
                            <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3">
                                <input type="file" accept="application/pdf,.pdf" aria-label="Fichier CV (PDF)"
                                    onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                                    className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-800" />
                                <p className="mt-1.5 text-[11px] text-slate-500">PDF, 5 Mo au maximum.</p>
                                <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-700">
                                    <Checkbox checked={saveCv} onCheckedChange={(checked) => setSaveCv(checked)} />
                                    Garder ce CV dans mon profil professionnel
                                </label>
                            </div>
                        )}
                        {errors.cv && <p className="mt-1 text-xs text-red-600">{errors.cv}</p>}
                    </fieldset>

                    <label className="block text-xs font-semibold text-slate-800">
                        Lettre de motivation {job.require_cover_letter ? "*" : "(facultatif)"}
                        <textarea rows={5} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} maxLength={5000}
                            aria-invalid={Boolean(errors.cover_letter)}
                            placeholder="Expliquez pourquoi votre parcours correspond à ce poste…" className={input} />
                        {errors.cover_letter && <span className="mt-1 block text-xs font-normal text-red-600">{errors.cover_letter}</span>}
                    </label>

                    <label className="block text-xs font-semibold text-slate-800">
                        Portfolio, GitHub ou site {job.require_portfolio ? "*" : "(facultatif)"}
                        <input type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://…"
                            aria-invalid={Boolean(errors.portfolio_url)} className={input} />
                        {errors.portfolio_url && <span className="mt-1 block text-xs font-normal text-red-600">{errors.portfolio_url}</span>}
                    </label>

                    <div>
                        <p className="text-xs font-semibold text-slate-800">Documents complémentaires (PDF, {MAX_ATTACHMENTS} au maximum)</p>
                        {job.other_documents.length > 0 && <p className="mt-0.5 text-[11px] text-slate-500">Demandés : {job.other_documents.join(" · ")}</p>}
                        <ul className="mt-1.5 space-y-1">
                            {attachments.map((file, i) => (
                                <li key={`${file.name}-${i}`} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-700">
                                    <span className="inline-flex min-w-0 items-center gap-1.5"><Paperclip className="size-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{file.name}</span></span>
                                    <button type="button" aria-label={`Retirer ${file.name}`} onClick={() => setAttachments((list) => list.filter((_, j) => j !== i))}
                                        className="text-slate-400 hover:text-red-600"><Trash2 className="size-3.5" /></button>
                                </li>
                            ))}
                        </ul>
                        {attachments.length < MAX_ATTACHMENTS && (
                            <input type="file" multiple accept="application/pdf,.pdf" aria-label="Ajouter des documents complémentaires"
                                onChange={(e) => { addAttachments(e.target.files); e.target.value = ""; }}
                                className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border file:border-slate-200 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-800" />
                        )}
                        {errors.attachments && <p className="mt-1 text-xs text-red-600">{errors.attachments}</p>}
                    </div>

                    {job.questions.length > 0 && (
                        <div className="space-y-3 border-t border-slate-100 pt-3">
                            <p className="text-xs font-bold text-slate-900">Questions du recruteur *</p>
                            {job.questions.map((q, i) => (
                                <label key={`${i}-${q}`} className="block text-xs font-medium text-slate-700">
                                    {q}
                                    <textarea rows={2} value={answers[i]} maxLength={2000}
                                        onChange={(e) => setAnswers((list) => list.map((a, j) => (j === i ? e.target.value : a)))}
                                        aria-invalid={Boolean(errors.answers) && !answers[i].trim()} className={input} />
                                </label>
                            ))}
                            {errors.answers && <p className="text-xs text-red-600">{errors.answers}</p>}
                        </div>
                    )}

                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                        <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Annuler</button>
                        <button type="button" onClick={() => { if (check()) setStep("preview"); }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800">
                            <Eye className="size-3.5" aria-hidden="true" /> Vérifier ma candidature
                        </button>
                    </div>
                </div>
            )}
        </Modal>
    );
}
