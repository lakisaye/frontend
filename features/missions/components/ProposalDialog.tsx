"use client";

import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { Modal } from "@/features/opportunities/components/Modal";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { currencySymbol, formatCompensation } from "../constants";
import { missionKeys, missionQuery } from "../queries";
import { sendProposal } from "../services/missions-service";
import type { Mission } from "../types";

type Errors = Partial<Record<"amount" | "delay" | "message" | "methodology" | "form", string>>;

/** Envoyer une proposition. Une fois envoyée, elle ne se modifie plus. */
export function ProposalDialog({ mission, onClose }: {
    mission: Mission;
    onClose: () => void;
}) {
    const queryClient = useQueryClient();
    const [amount, setAmount] = useState("");
    const [delay, setDelay] = useState("");
    const [message, setMessage] = useState("");
    const [methodology, setMethodology] = useState("");
    const [errors, setErrors] = useState<Errors>({});
    const [busy, setBusy] = useState(false);
    // La mission telle qu'elle a été lue : modifiée depuis, elle se relit avant de répondre.
    const [version, setVersion] = useState(mission.updated_at);
    const volunteer = mission.compensation_model === "volunteer";

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        const local: Errors = {};
        if (!delay.trim()) local.delay = "Indiquez le délai de réalisation.";
        if (message.trim().length < 30) local.message = "Présentez votre proposition en 30 caractères au moins.";
        if (amount && !/^\d+$/.test(amount.replace(/\s/g, ""))) local.amount = "Un montant entier, sans décimales.";
        setErrors(local);
        if (Object.keys(local).length) return;
        setBusy(true);
        const data = {
            amount: amount ? Number(amount.replace(/\s/g, "")) : null, delay: delay.trim(), message: message.trim(),
            methodology: methodology.trim(),
        };
        try {
            await sendProposal(mission.id, { ...data, version });
            void queryClient.invalidateQueries({ queryKey: missionKeys.all });
            onClose();
        } catch (err) {
            const body = isApiError(err) ? (err.data as Record<string, string[] | string> | null) : null;
            const first = (key: string) => (Array.isArray(body?.[key]) ? (body?.[key] as string[])[0] : undefined);
            setErrors({
                amount: first("amount"), delay: first("delay"), message: first("message"),
                form: first("detail") ?? first("non_field_errors") ?? (Array.isArray(body) ? body[0] : undefined) ??
                    (first("amount") || first("delay") || first("message") ? undefined : getErrorMessage(err)),
            });
            if (first("detail")) {
                const fresh = await queryClient.fetchQuery({ ...missionQuery(mission.id), staleTime: 0 }).catch(() => null);
                if (fresh) setVersion(fresh.updated_at);
            }
            setBusy(false);
        }
    };

    const fieldClass = "mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none";
    const error = (key: keyof Errors) => errors[key] && <span className="mt-1 block text-xs font-normal text-red-600">{errors[key]}</span>;

    return (
        <Modal width="max-w-xl" onClose={onClose} title="Envoyer une proposition"
            subtitle={mission.title}>
            <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
                <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                    Rémunération annoncée : <span className="font-semibold text-slate-900">{formatCompensation(mission)}</span>.
                    Seul le publieur voit votre proposition. Une fois envoyée, elle ne se modifie plus ;
                    vous pouvez la retirer tant qu’il n’a pas répondu.
                </p>
                {errors.form && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{errors.form}</p>}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {!volunteer && (
                        <label className="block text-xs font-semibold text-slate-700">
                            Montant proposé ({currencySymbol(mission.currency)})
                            <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)}
                                placeholder="Facultatif" className={fieldClass} />
                            {error("amount")}
                        </label>
                    )}
                    <label className="block text-xs font-semibold text-slate-700">
                        Délai de réalisation *
                        <input value={delay} onChange={(e) => setDelay(e.target.value)} maxLength={60}
                            placeholder="Ex : 3 semaines" className={fieldClass} />
                        {error("delay")}
                    </label>
                </div>
                <label className="block text-xs font-semibold text-slate-700">
                    Présentation et expérience *
                    <textarea rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={3000}
                        placeholder="Pourquoi vous ? Missions comparables, références, disponibilité…" className={fieldClass} />
                    {error("message")}
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                    Méthodologie
                    <textarea rows={4} value={methodology} onChange={(e) => setMethodology(e.target.value)} maxLength={3000}
                        placeholder="Les grandes étapes de réalisation, les points à clarifier…" className={fieldClass} />
                </label>
                <div className="flex justify-end gap-2 pt-1">
                    <button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">Annuler</button>
                    <button type="submit" disabled={busy} className="rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                        {busy ? "Envoi…" : "Envoyer ma proposition"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
