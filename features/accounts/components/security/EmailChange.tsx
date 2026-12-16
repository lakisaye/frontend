"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Mail } from "lucide-react";

import {
    cancelEmailChange, confirmEmailChange, listEmails, requestEmailChange, resendEmailChangeCode,
} from "@/features/auth/services/security-service";
import { splitAllauthErrors } from "@/features/auth/lib/allauth-errors";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { FormMessage, SubmitButton, TextField } from "../form-ui";
import { useSensitiveAction } from "./useSensitiveAction";

type Step = { step: "idle" } | { step: "form" } | { step: "code"; email: string };

/**
 * Changement d'adresse e-mail : nouvelle adresse → code à 6 chiffres envoyé à celle-ci →
 * elle remplace l'ancienne (qui est prévenue). Mot de passe redemandé au départ.
 */
export function EmailChange({ current, onChanged }: { current: string; onChanged: () => Promise<unknown> }) {
    const { run, prompt } = useSensitiveAction();
    const [state, setState] = useState<Step>({ step: "idle" });
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    // Changement commencé puis abandonné (onglet fermé) : on propose de le reprendre.
    useEffect(() => {
        const controller = new AbortController();
        listEmails(controller.signal).then((list) => {
            const waiting = list.find((item) => !item.primary && !item.verified);
            if (waiting) setState({ step: "code", email: waiting.email });
        }, () => undefined);
        return () => controller.abort();
    }, []);

    async function start(e: FormEvent) {
        e.preventDefault();
        setError(null);
        const next = email.trim();
        if (!next || next.toLowerCase() === current.toLowerCase()) {
            setError("Saisissez une adresse différente de l'actuelle.");
            return;
        }
        setBusy(true);
        try {
            const done = await run(() => requestEmailChange(next));
            if (done) {
                setCode("");
                setState({ step: "code", email: next });
            }
        } catch (err) {
            const { fieldErrors, formError } = splitAllauthErrors(err, ["email"] as const);
            setError(fieldErrors.email ?? formError);
        } finally {
            setBusy(false);
        }
    }

    async function confirm(e: FormEvent) {
        e.preventDefault();
        if (state.step !== "code") return;
        setError(null);
        setBusy(true);
        try {
            await confirmEmailChange(code.trim().toUpperCase());
            setState({ step: "idle" });
            setNotice(`Votre adresse est désormais ${state.email}. L'ancienne a été prévenue.`);
            await onChanged();
        } catch (err) {
            if (isApiError(err) && err.status === 409) {
                setError("Code expiré ou trop d'essais. Renvoyez un nouveau code.");
            } else {
                setError(isApiError(err) && err.status === 400 ? "Code incorrect." : getErrorMessage(err));
            }
        } finally {
            setBusy(false);
        }
    }

    async function resend() {
        if (state.step !== "code") return;
        setError(null);
        setBusy(true);
        try {
            await run(() => resendEmailChangeCode(state.email));
            setNotice(`Nouveau code envoyé à ${state.email}.`);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    async function cancel() {
        if (state.step === "code") await cancelEmailChange(state.email).catch(() => undefined);
        setState({ step: "idle" });
        setError(null);
        setNotice(null);
    }

    if (state.step === "idle") {
        return (
            <div className="sm:col-span-2 space-y-2">
                {notice && <FormMessage type="success">{notice}</FormMessage>}
                <button type="button" onClick={() => { setEmail(""); setNotice(null); setState({ step: "form" }); }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
                    <Mail className="size-4" /> Changer d&apos;adresse e-mail
                </button>
            </div>
        );
    }

    return (
        <div className="sm:col-span-2 space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            {error && <FormMessage type="error">{error}</FormMessage>}
            {notice && <FormMessage type="success">{notice}</FormMessage>}

            {state.step === "form" ? (
                <form onSubmit={start} className="space-y-3" noValidate>
                    <TextField id="new-email" label="Nouvelle adresse e-mail" type="email" autoComplete="email" autoFocus
                        value={email} onChange={(e) => setEmail(e.target.value)}
                        hint="Un code de confirmation y sera envoyé. Votre adresse actuelle reste active d'ici là." />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={cancel} className="h-10 rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-white">Annuler</button>
                        <SubmitButton pending={busy}>Envoyer le code</SubmitButton>
                    </div>
                </form>
            ) : (
                <form onSubmit={confirm} className="space-y-3" noValidate>
                    <p className="text-sm text-slate-700">
                        Saisissez le code reçu à <strong>{state.email}</strong> (valable 15 minutes).
                    </p>
                    <TextField id="email-code" label="Code de confirmation" autoComplete="one-time-code" autoFocus maxLength={12}
                        value={code} onChange={(e) => setCode(e.target.value)} />
                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <button type="button" onClick={resend} disabled={busy} className="mr-auto text-sm font-medium text-blue-700 hover:underline disabled:opacity-60">
                            Renvoyer le code
                        </button>
                        <button type="button" onClick={cancel} className="h-10 rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-white">Annuler le changement</button>
                        <SubmitButton pending={busy}>Confirmer</SubmitButton>
                    </div>
                </form>
            )}
            {prompt}
        </div>
    );
}
