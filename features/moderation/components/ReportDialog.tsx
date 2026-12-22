"use client";

import { useState } from "react";
import { ArrowLeft, Ban, CheckCircle2, ChevronRight, EyeOff } from "lucide-react";

import { ErrorBanner, Textarea } from "@/components/forms/fields";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { reasonsFor, TARGET_NAMES } from "../constants";
import { sendReport } from "../services/moderation-service";
import type { ReportReason, ReportTarget } from "../types";
import { useSafety } from "./SafetyProvider";

/**
 * Signalement guidé en trois temps : motif, précisions, puis remerciement avec la possibilité
 * de masquer ou de bloquer la personne.
 */
export function ReportDialog({ target, onClose }: { target: ReportTarget; onClose: () => void }) {
    const { block, mute } = useSafety();
    const [reason, setReason] = useState<ReportReason | null>(null);
    const [details, setDetails] = useState("");
    const [result, setResult] = useState<"sent" | "already" | null>(null);
    const [pending, setPending] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const reasons = reasonsFor(target.type);
    const chosen = reasons.find((r) => r.id === reason);
    const name = TARGET_NAMES[target.type];

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (!reason) return;
        setPending(true);
        setErrors({});
        try {
            const { already_reported } = await sendReport({ target_type: target.type, target_id: target.id, reason, details: details.trim() });
            setResult(already_reported ? "already" : "sent");
        } catch (err) {
            const fields = getFieldErrors(err);
            setErrors(fields.details ? fields : { detail: getErrorMessage(err) });
        } finally {
            setPending(false);
        }
    };

    const person = target.author;
    const option = "flex w-full items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-left hover:bg-slate-50";

    return (
        <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
            <DialogContent className="max-h-[85dvh] grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-lg">
                <header className="flex items-center gap-2 border-b border-slate-100 px-5 py-4 pr-12">
                    {chosen && !result && (
                        <button type="button" onClick={() => { setReason(null); setErrors({}); }} aria-label="Revenir aux motifs"
                            className="touch-target -ml-1.5 rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                            <ArrowLeft className="size-5" aria-hidden="true" />
                        </button>
                    )}
                    <DialogTitle className="font-display text-base font-bold text-slate-900">
                        {result ? "Merci pour votre signalement" : `Signaler ${name}`}
                    </DialogTitle>
                </header>

                {result ? (
                    <div className="overflow-y-auto p-5">
                        <div className="flex gap-3">
                            <CheckCircle2 className="size-6 shrink-0 text-emerald-600" aria-hidden="true" />
                            <DialogDescription className="text-sm leading-relaxed text-slate-600">
                                {result === "already"
                                    ? "Vous aviez déjà signalé ce contenu : notre équipe l'examine. "
                                    : "Notre équipe va l'examiner. "}
                                Vous recevrez une notification quand une décision sera prise. Votre identité reste confidentielle.
                            </DialogDescription>
                        </div>
                        {person && (
                            <div className="mt-5 space-y-2">
                                <p className="text-sm font-semibold text-slate-900">Vous pouvez aussi</p>
                                <button type="button" className={option} onClick={() => void mute(person).then((ok) => ok && onClose())}>
                                    <EyeOff className="size-5 shrink-0 text-slate-500" aria-hidden="true" />
                                    <span>
                                        <span className="block text-sm font-semibold text-slate-900">Masquer {person.display_name}</span>
                                        <span className="block text-xs text-slate-500">Ne plus voir ses publications dans votre fil.</span>
                                    </span>
                                </button>
                                <button type="button" className={option} onClick={() => { onClose(); void block(person); }}>
                                    <Ban className="size-5 shrink-0 text-red-600" aria-hidden="true" />
                                    <span>
                                        <span className="block text-sm font-semibold text-slate-900">Bloquer {person.display_name}</span>
                                        <span className="block text-xs text-slate-500">Vous ne pourrez plus vous voir ni vous contacter.</span>
                                    </span>
                                </button>
                            </div>
                        )}
                        <button type="button" onClick={onClose}
                            className="mt-5 w-full rounded-xl bg-blue-700 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">Terminé</button>
                    </div>
                ) : chosen ? (
                    <form onSubmit={(e) => void submit(e)} className="space-y-4 overflow-y-auto p-5">
                        <div>
                            <p className="text-sm font-semibold text-slate-900">{chosen.label}</p>
                            <DialogDescription className="mt-0.5 text-sm text-slate-600">{chosen.hint}</DialogDescription>
                        </div>
                        {errors.detail && <ErrorBanner>{errors.detail}</ErrorBanner>}
                        <Textarea id="report-details" label={chosen.id === "other" ? "Expliquez le problème" : "Précisions (facultatif)"} value={details}
                            onChange={(e) => setDetails(e.target.value)} maxLength={1000} rows={4} error={errors.details} required={chosen.id === "other"} />
                        <p className="text-xs text-slate-500">
                            L&apos;auteur ne saura pas qui l&apos;a signalé. Si une personne est en danger immédiat, contactez d&apos;abord les secours.
                        </p>
                        <button type="submit" disabled={pending}
                            className="w-full rounded-xl bg-blue-700 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                            {pending ? "Envoi…" : "Envoyer le signalement"}
                        </button>
                    </form>
                ) : (
                    <div className="overflow-y-auto pb-2">
                        <DialogDescription className="px-5 pt-4 pb-2 text-sm text-slate-600">
                            Pourquoi signalez-vous {name} ?
                        </DialogDescription>
                        <ul>
                            {reasons.map((r) => (
                                <li key={r.id}>
                                    <button type="button" onClick={() => setReason(r.id)}
                                        className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left text-sm font-medium text-slate-900 outline-none hover:bg-slate-50 focus-visible:bg-slate-100">
                                        {r.label}
                                        <ChevronRight className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
