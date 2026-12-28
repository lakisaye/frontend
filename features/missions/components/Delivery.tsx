"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, FileText, Paperclip, X } from "lucide-react";

import { MAX_ATTACHMENTS, formatDate, formatDateTime, formatSize, pdfProblem } from "@/features/opportunities/constants";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { deliveriesQuery, historyQuery, missionKeys } from "../queries";
import { sendDelivery } from "../services/missions-service";
import type { Delivery, DeliveryInput, Mission } from "../types";

const DELIVERY_BADGE: Record<Delivery["status"], string> = {
    submitted: "bg-indigo-50 text-indigo-700 border-indigo-200",
    accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
    changes: "bg-amber-50 text-amber-800 border-amber-200",
};

type Links = { repository_url?: string; demo_url?: string; design_url?: string };
type Attachment = { id: string; name: string; size: number; url: string };

/** Liens (dépôt, démonstration, maquettes) et PDF joints à une livraison ou à une soumission. */
export function DeliveryLinks({ links, files }: { links: Links; files: Attachment[] }) {
    const items = ([["Dépôt de code", links.repository_url], ["Démonstration", links.demo_url], ["Maquettes", links.design_url]] as const)
        .filter(([, url]) => url);
    if (!items.length && !files.length) return null;
    return (
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {items.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50">
                    <ExternalLink className="size-3.5" aria-hidden="true" /> {label}
                </a>
            ))}
            {files.map((f) => (
                <a key={f.id} href={f.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium text-blue-700 hover:bg-slate-50">
                    <FileText className="size-3.5" aria-hidden="true" /> {f.name} ({formatSize(f.size)})
                </a>
            ))}
        </div>
    );
}

/** Une livraison : message, liens, fichiers PDF et retour du publieur. */
export function DeliveryItem({ delivery, actions }: { delivery: Delivery; actions?: ReactNode }) {
    return (
        <article className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">{delivery.author_name}</span> · {formatDateTime(delivery.created_at)}
                </p>
                <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${DELIVERY_BADGE[delivery.status]}`}>{delivery.status_label}</span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-800">{delivery.message}</p>
            <DeliveryLinks links={delivery} files={delivery.files} />
            {delivery.review_comment && (
                <div className="mt-3 rounded-xl border-l-2 border-amber-500 bg-amber-50/60 px-3.5 py-2.5">
                    <p className="text-[11px] font-semibold text-amber-900">Retour du publieur · {formatDate(delivery.reviewed_at)}</p>
                    <p className="mt-0.5 whitespace-pre-line text-sm text-slate-800">{delivery.review_comment}</p>
                </div>
            )}
            {actions}
        </article>
    );
}

/** Historique de la mission (publieur et prestataire). */
export function MissionHistory({ missionId }: { missionId: string }) {
    const events = useQuery(historyQuery(missionId)).data ?? [];
    if (events.length === 0) return <p className="text-sm text-slate-500">Aucun événement pour le moment.</p>;
    return (
        <ol className="space-y-3 border-l-2 border-slate-100 pl-4">
            {events.map((e) => (
                <li key={e.id} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1 size-2.5 rounded-full border-2 border-white bg-blue-600" aria-hidden="true" />
                    <p className="font-semibold text-slate-900">{e.kind_label}
                        <span className="font-normal text-slate-500"> · {formatDateTime(e.created_at)}{e.actor_name ? ` · ${e.actor_name}` : ""}</span>
                    </p>
                    {e.changes.length > 0 && <p className="mt-0.5 text-slate-600">{e.changes.join(", ")}</p>}
                    {e.message && <p className="mt-0.5 whitespace-pre-line text-slate-600">{e.message}</p>}
                </li>
            ))}
        </ol>
    );
}

/** Espace du prestataire retenu : livrer, suivre les retours et l'historique. */
export function AssigneeWorkspace({ mission }: { mission: Mission }) {
    const deliveries = useQuery(deliveriesQuery(mission.id)).data ?? [];
    return (
        <section className="surface p-6">
            <h2 className="font-display text-base font-bold text-slate-900">Mon espace prestataire</h2>
            <p className="mt-1 text-xs text-slate-500">
                {mission.status === "in_progress" ? "Livrez votre travail quand il est prêt : le publieur le valide ou demande des corrections."
                    : mission.status === "in_review" ? "Votre livraison est en cours d’évaluation par le publieur."
                    : mission.status === "completed" ? "Mission validée par le publieur. Bravo !"
                    : "Cette mission a été annulée."}
            </p>
            {mission.status === "in_progress" && <DeliveryForm mission={mission} />}
            {deliveries.length > 0 && (
                <div className="mt-5 space-y-3">
                    <h3 className="text-sm font-bold text-slate-900">Mes livraisons</h3>
                    {deliveries.map((d) => <DeliveryItem key={d.id} delivery={d} />)}
                </div>
            )}
            <div className="mt-5">
                <h3 className="mb-3 text-sm font-bold text-slate-900">Historique</h3>
                <MissionHistory missionId={mission.id} />
            </div>
        </section>
    );
}

function DeliveryForm({ mission }: { mission: Mission }) {
    const queryClient = useQueryClient();
    const input = useRef<HTMLInputElement>(null);
    const [form, setForm] = useState<DeliveryInput>({ message: "", repository_url: "", demo_url: "", design_url: "", files: [] });
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const set = (patch: Partial<DeliveryInput>) => setForm((f) => ({ ...f, ...patch }));

    const addFiles = (list: FileList | null) => {
        const files = Array.from(list ?? []);
        const problem = files.map(pdfProblem).find(Boolean);
        if (problem) { setError(problem); return; }
        if (form.files.length + files.length > MAX_ATTACHMENTS) { setError(`${MAX_ATTACHMENTS} fichiers au maximum.`); return; }
        setError(null);
        set({ files: [...form.files, ...files] });
    };

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (form.message.trim().length < 10) { setError("Décrivez ce que vous livrez."); return; }
        if (!form.files.length && !form.repository_url && !form.demo_url && !form.design_url) {
            setError("Joignez un fichier PDF ou un lien (dépôt, démonstration, maquettes)."); return;
        }
        setBusy(true);
        setError(null);
        try {
            await sendDelivery(mission.id, { ...form, message: form.message.trim() });
            setForm({ message: "", repository_url: "", demo_url: "", design_url: "", files: [] });
            void queryClient.invalidateQueries({ queryKey: missionKeys.all });
        } catch (err) {
            const body = isApiError(err) ? (err.data as Record<string, string[]> | null) : null;
            setError(Object.values(body ?? {})[0]?.[0] ?? getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    const field = "mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none";
    return (
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-xl bg-slate-50 p-4">
            <label className="block text-xs font-semibold text-slate-700">Ce que je livre *
                <textarea rows={4} value={form.message} onChange={(e) => set({ message: e.target.value })} maxLength={3000}
                    placeholder="Fonctionnalités réalisées, instructions de test, points d’attention…" className={`${field} bg-white`} />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {([["repository_url", "Dépôt de code"], ["demo_url", "Démonstration"], ["design_url", "Maquettes"]] as const).map(([key, label]) => (
                    <label key={key} className="block text-xs font-semibold text-slate-700">{label}
                        <input type="url" value={form[key]} onChange={(e) => set({ [key]: e.target.value })} placeholder="https://…" className={`${field} bg-white`} />
                    </label>
                ))}
            </div>
            <div>
                <input ref={input} type="file" multiple accept="application/pdf,.pdf" className="sr-only" aria-label="Joindre des fichiers PDF"
                    onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
                <button type="button" onClick={() => input.current?.click()} disabled={form.files.length >= MAX_ATTACHMENTS}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 disabled:opacity-50">
                    <Paperclip className="size-3.5" aria-hidden="true" /> Joindre un PDF ({form.files.length}/{MAX_ATTACHMENTS})
                </button>
                {form.files.length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                        {form.files.map((f, i) => (
                            <li key={`${f.name}-${i}`} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-slate-700">
                                <FileText className="size-3.5" aria-hidden="true" /> {f.name}
                                <button type="button" aria-label={`Retirer ${f.name}`} onClick={() => set({ files: form.files.filter((_, j) => j !== i) })}
                                    className="text-slate-400 hover:text-red-700"><X className="size-3" /></button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
            <div className="flex justify-end">
                <button type="submit" disabled={busy} className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                    {busy ? "Envoi…" : "Livrer la mission"}
                </button>
            </div>
        </form>
    );
}
