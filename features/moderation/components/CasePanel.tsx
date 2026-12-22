"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, RotateCcw } from "lucide-react";

import { ErrorBanner, Select, Textarea } from "@/components/forms/fields";
import { Card } from "@/components/shared/Card";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { Skeleton } from "@/components/shared/skeletons";
import { Attachments } from "@/features/messaging/components/Attachments";
import { ProfileAvatar } from "@/features/profiles";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { decisionsFor, mainReason, REASONS, SUSPENSION_DURATIONS } from "../constants";
import { caseQuery, moderationKeys } from "../queries";
import { decideCase, rejectAppeal, reverseCase } from "../services/moderation-service";
import type { Decision, ModerationCaseDetail, ReportReason } from "../types";

const DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" });
const date = (iso: string) => DATE.format(new Date(iso));
const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;
const heading = "font-display text-sm font-semibold text-slate-900";

/** Dossier ouvert : contenu signalé, signalements, antécédents, décision et journal. */
export function CasePanel({ id, onBack }: { id: string; onBack: () => void }) {
    const queryClient = useQueryClient();
    const query = useQuery(caseQuery(id));
    const item = query.data;

    const saved = (next: ModerationCaseDetail) => {
        queryClient.setQueryData(moderationKeys.case(id), next);
        void queryClient.invalidateQueries({ queryKey: moderationKeys.all });
    };

    if (query.isPending) return <Skeleton className="h-96 rounded-xl" />;
    if (!item) return <Card className="p-5"><p role="alert" className="text-sm text-red-700">{getErrorMessage(query.error)}</p></Card>;

    const { warnings, hidden, suspensions } = item.history;
    const past = [
        warnings && plural(warnings, "avertissement", "avertissements"),
        hidden && plural(hidden, "contenu masqué", "contenus masqués"),
        suspensions && plural(suspensions, "suspension", "suspensions"),
    ].filter(Boolean).join(", ");

    return (
        <Card aria-label="Dossier" className="space-y-5 p-5 sm:p-6">
            <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 lg:hidden">
                <ArrowLeft className="size-4" aria-hidden="true" /> Dossiers
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3">
                {item.owner ? (
                    <Link href={`/profile/${item.owner.username}`} className="flex min-w-0 items-center gap-3">
                        <ProfileAvatar name={item.owner.display_name} src={item.owner.avatar} />
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-slate-900">{item.owner.display_name}</span>
                            <span className="block truncate text-xs text-slate-500">@{item.owner.username} · {past ? `Antécédents : ${past}` : "Aucun antécédent"}</span>
                        </span>
                    </Link>
                ) : <p className="text-sm text-slate-500">Compte supprimé</p>}
                {/* Une conversation privée ne s'ouvre pas à l'équipe : le message signalé est ci-dessous. */}
                {item.target_exists && item.target_type !== "message" && (
                    <Link href={item.url} target="_blank" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">
                        Voir en contexte <ExternalLink className="size-3.5" aria-hidden="true" />
                    </Link>
                )}
            </div>

            <div>
                <h2 className={heading}>{item.target_label} au moment du signalement</h2>
                <p className="mt-2 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed break-words whitespace-pre-line text-slate-800">
                    {item.excerpt || item.title || "Aucun texte : ouvrez le contenu pour l'examiner."}
                </p>
                {item.attachments.length > 0 && <Attachments items={item.attachments} />}
                {!item.target_exists && <p className="mt-1.5 text-xs text-slate-500">Ce contenu a été supprimé depuis.</p>}
            </div>

            <div>
                <h2 className={heading}>{plural(item.reports_count, "signalement", "signalements")}</h2>
                <ul className="mt-2 divide-y divide-slate-100">
                    {item.reports.map((report) => (
                        <li key={report.id} className="py-2 text-sm">
                            <p className="flex flex-wrap justify-between gap-x-3">
                                <span className="font-medium text-slate-900">{report.reason_label}</span>
                                <span className="text-xs text-slate-500">{report.reporter ? `@${report.reporter.username}` : "Compte supprimé"} · {date(report.created_at)}</span>
                            </p>
                            {report.details && <p className="mt-0.5 break-words whitespace-pre-line text-slate-600">{report.details}</p>}
                        </li>
                    ))}
                </ul>
            </div>

            {item.status === "open" ? <DecisionForm item={item} onSaved={saved} /> : <Outcome item={item} onSaved={saved} />}

            {item.actions.length > 0 && (
                <div className="border-t border-slate-100 pt-4">
                    <h2 className={heading}>Journal</h2>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                        {item.actions.map((action) => (
                            <li key={action.id}>
                                <span className="font-semibold text-slate-900">{action.kind_label}</span>
                                {action.moderator && ` par @${action.moderator.username}`} · {date(action.created_at)}
                                {action.note && <span className="block whitespace-pre-line text-slate-500">Note : {action.note}</span>}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </Card>
    );
}

function DecisionForm({ item, onSaved }: { item: ModerationCaseDetail; onSaved: (next: ModerationCaseDetail) => void }) {
    const confirm = useConfirm();
    const [decision, setDecision] = useState<Decision | null>(null);
    const [reason, setReason] = useState<string>(mainReason(item.reports));
    const [days, setDays] = useState("7");
    const [message, setMessage] = useState("");
    const [note, setNote] = useState("");
    const [pending, setPending] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const measure = decision !== null && decision !== "dismiss";

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!decision) return;
        if (decision === "suspend") {
            const ok = await confirm({
                title: `Suspendre ${item.owner?.display_name ?? "ce compte"} ?`,
                description: "Le membre est déconnecté tout de suite, prévenu par e-mail, et son profil et ses publications disparaissent du site.",
                confirmLabel: "Suspendre",
                destructive: true,
            });
            if (!ok) return;
        }
        setPending(true);
        setErrors({});
        try {
            onSaved(await decideCase(item.id, {
                decision, note: note.trim(),
                reason: measure ? reason as ReportReason : "",
                message: measure ? message.trim() : "",
                suspension_days: decision === "suspend" && days ? Number(days) : null,
            }));
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(Object.keys(fields).length ? fields : { detail: getErrorMessage(err) });
        } finally {
            setPending(false);
        }
    };

    return (
        <form onSubmit={(e) => void submit(e)} className="space-y-4 border-t border-slate-100 pt-4" aria-label="Décision">
            <fieldset>
                <legend className={heading}>Votre décision</legend>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {decisionsFor(item.target_type).map((d) => (
                        <label key={d.id} className={`cursor-pointer rounded-xl border p-3 has-focus-visible:ring-2 has-focus-visible:ring-blue-500/40 ${decision === d.id ? "border-blue-700 bg-blue-50" : "border-slate-200 hover:bg-slate-50"}`}>
                            <input type="radio" name="decision" value={d.id} checked={decision === d.id} onChange={() => setDecision(d.id)} className="sr-only" />
                            <span className="block text-sm font-semibold text-slate-900">{d.label}</span>
                            <span className="block text-xs text-slate-500">{d.hint}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
            {(errors.detail || errors.decision) && <ErrorBanner>{errors.detail ?? errors.decision}</ErrorBanner>}
            {measure && (
                <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Select id="decision-reason" label="Motif retenu" value={reason} onValueChange={setReason} error={errors.reason}>
                            {REASONS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                        </Select>
                        {decision === "suspend" && (
                            <Select id="decision-days" label="Durée" value={days} onValueChange={setDays}>
                                {SUSPENSION_DURATIONS.map((d) => <option key={d.label} value={d.days ? String(d.days) : ""}>{d.label}</option>)}
                            </Select>
                        )}
                    </div>
                    <Textarea id="decision-message" label="Message à l'auteur (facultatif)" value={message} onChange={(e) => setMessage(e.target.value)}
                        maxLength={1000} rows={3} error={errors.message} />
                </>
            )}
            {decision && (
                <>
                    <Textarea id="decision-note" label="Note interne (facultative)" value={note} onChange={(e) => setNote(e.target.value)}
                        maxLength={1000} rows={2} hint="Visible de l'équipe seulement." error={errors.note} />
                    <div className="flex justify-end">
                        <button type="submit" disabled={pending}
                            className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${decision === "suspend" ? "bg-red-600 hover:bg-red-700" : "bg-blue-700 hover:bg-blue-800"}`}>
                            {pending ? "Enregistrement…" : "Valider la décision"}
                        </button>
                    </div>
                </>
            )}
        </form>
    );
}

function Outcome({ item, onSaved }: { item: ModerationCaseDetail; onSaved: (next: ModerationCaseDetail) => void }) {
    const [note, setNote] = useState("");
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const appealed = item.appeal_status === "pending";
    const reversible = item.decision !== "dismiss" && !item.reversed_at;

    const run = async (action: typeof reverseCase) => {
        setPending(true);
        setError(null);
        try { onSaved(await action(item.id, note.trim())); setNote(""); } catch (err) { setError(getErrorMessage(err)); } finally { setPending(false); }
    };

    return (
        <div className="space-y-3 border-t border-slate-100 pt-4">
            <h2 className={heading}>Décision : {item.decision_label}{item.reversed_at && " (annulée)"}</h2>
            <p className="text-xs text-slate-500">
                {[item.reason_label, item.decided_by && `par @${item.decided_by.username}`, item.decided_at && date(item.decided_at),
                    item.suspended_until && `jusqu'au ${date(item.suspended_until)}`].filter(Boolean).join(" · ")}
            </p>
            {item.message && <p className="text-sm whitespace-pre-line text-slate-700">{item.message}</p>}
            {item.appeal_message && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-slate-800">
                    <p className="font-semibold">Contestation de l&apos;auteur</p>
                    <p className="mt-1 break-words whitespace-pre-line">{item.appeal_message}</p>
                </div>
            )}
            {error && <ErrorBanner>{error}</ErrorBanner>}
            {reversible && (
                <>
                    <Textarea id="outcome-note" label="Note interne (facultative)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={2} />
                    <div className="flex flex-wrap justify-end gap-2">
                        {appealed && (
                            <button type="button" disabled={pending} onClick={() => void run(rejectAppeal)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">Maintenir la décision</button>
                        )}
                        <button type="button" disabled={pending} onClick={() => void run(reverseCase)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                            <RotateCcw className="size-4" aria-hidden="true" /> {appealed ? "Accepter et annuler la décision" : "Annuler la décision"}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
