"use client";

import { useRef, useState, type FormEvent } from "react";
import { Lock } from "lucide-react";

import {
    confirmReauthEmailCode, reauthFlows, reauthenticate, reauthenticateWithCode, requestReauthEmailCode,
} from "@/features/auth/services/security-service";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { FormMessage, SubmitButton, TextField } from "../form-ui";

type Method = "password" | "totp" | "email";

/**
 * Actions sensibles (e-mail, double authentification, comptes liés) : si le serveur exige
 * une confirmation récente (401), on la demande sur place puis on relance l'action.
 *
 *     const { run, prompt } = useSensitiveAction();
 *     run(() => deactivateTotp());   // et {prompt} dans le rendu
 */
export function useSensitiveAction() {
    const [methods, setMethods] = useState<Method[] | null>(null);
    const pendingAction = useRef<(() => Promise<unknown>) | null>(null);
    const settle = useRef<((ok: boolean) => void) | null>(null);

    async function run<T>(action: () => Promise<T>): Promise<T | undefined> {
        try {
            return await action();
        } catch (error) {
            const flows = reauthFlows(error);
            if (flows.length === 0) throw error;
            const offered: Method[] = [];
            if (flows.includes("reauthenticate")) offered.push("password");
            if (flows.includes("mfa_reauthenticate")) offered.push("totp");
            if (flows.includes("reauthenticate_by_code")) offered.push("email");
            pendingAction.current = action;
            setMethods(offered);
            const ok = await new Promise<boolean>((resolve) => { settle.current = resolve; });
            if (!ok) return undefined;
            return (await action()) as T;
        }
    }

    const close = (ok: boolean) => {
        setMethods(null);
        settle.current?.(ok);
        settle.current = null;
        pendingAction.current = null;
    };

    const prompt = methods ? <ReauthPrompt methods={methods} onDone={() => close(true)} onCancel={() => close(false)} /> : null;
    return { run, prompt };
}

function ReauthPrompt({ methods, onDone, onCancel }: { methods: Method[]; onDone: () => void; onCancel: () => void }) {
    const [method, setMethod] = useState<Method>(methods[0] ?? "password");
    const [value, setValue] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);
    const [codeSent, setCodeSent] = useState(false);

    const pick = (next: Method) => {
        setMethod(next);
        setValue("");
        setError(null);
    };

    async function sendCode() {
        setError(null);
        setPending(true);
        try {
            await requestReauthEmailCode();
            setCodeSent(true);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setPending(false);
        }
    }

    async function submit(e: FormEvent) {
        e.preventDefault();
        e.stopPropagation();
        setError(null);
        setPending(true);
        try {
            const cleaned = value.trim();
            if (method === "password") await reauthenticate(value);
            else if (method === "totp") await reauthenticateWithCode(cleaned.replace(/\s+/g, ""));
            else await confirmReauthEmailCode(cleaned.toUpperCase());
            onDone();
        } catch (err) {
            setPending(false);
            setError(isApiError(err) && err.status === 400
                ? (method === "password" ? "Mot de passe incorrect." : "Code incorrect ou expiré.")
                : getErrorMessage(err));
        }
    }

    const labels: Record<Method, string> = { password: "Mot de passe", totp: "Code de l'application", email: "Code par e-mail" };

    return (
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4" noValidate>
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Lock className="size-4 text-amber-700" /> Confirmez qu&apos;il s&apos;agit bien de vous
            </p>
            <p className="text-xs text-slate-600">Demandé pour les actions sensibles, valable 5 minutes.</p>

            {methods.length > 1 && (
                <div className="flex flex-wrap gap-1 rounded-lg bg-white/70 p-1" role="tablist">
                    {methods.map((m) => (
                        <button key={m} type="button" role="tab" aria-selected={method === m} onClick={() => pick(m)}
                            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium ${method === m ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"}`}>
                            {labels[m]}
                        </button>
                    ))}
                </div>
            )}

            {error && <FormMessage type="error">{error}</FormMessage>}

            {method === "email" && !codeSent ? (
                <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={sendCode} disabled={pending}
                        className="inline-flex h-10 items-center rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
                        {pending ? "Envoi…" : "Recevoir un code par e-mail"}
                    </button>
                    <button type="button" onClick={onCancel} className="h-10 rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-white">Annuler</button>
                </div>
            ) : (
                <>
                    <TextField
                        id="reauth-value"
                        label={labels[method]}
                        type={method === "password" ? "password" : "text"}
                        autoComplete={method === "password" ? "current-password" : "one-time-code"}
                        inputMode={method === "totp" ? "numeric" : undefined}
                        autoFocus
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        hint={method === "email" ? "Code envoyé à l'adresse de votre compte." : method === "totp" ? "Ou un code de secours." : undefined}
                    />
                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={onCancel} className="h-10 rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-white">Annuler</button>
                        <SubmitButton pending={pending}>Confirmer</SubmitButton>
                    </div>
                </>
            )}
        </form>
    );
}
