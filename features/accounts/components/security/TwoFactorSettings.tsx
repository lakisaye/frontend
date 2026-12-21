"use client";

import { useEffect, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import { Copy, Download, KeyRound, ShieldCheck, ShieldOff, Smartphone } from "lucide-react";

import {
    activateTotp, deactivateTotp, getRecoveryCodes, getTotpSetup, listAuthenticators, regenerateRecoveryCodes,
    type Authenticator, type RecoveryCodesAuthenticator, type TotpSetup,
} from "@/features/auth/services/security-service";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { FormMessage, SubmitButton, TextField } from "../form-ui";
import { useSensitiveAction } from "./useSensitiveAction";

type View =
    | { step: "idle" }
    | { step: "setup"; setup: TotpSetup; qr: string }
    | { step: "codes"; codes: string[]; fresh: boolean };

const button = "inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-60";

/** Paramètres › Sécurité › Double authentification (application + codes de secours). */
export function TwoFactorSettings() {
    const confirm = useConfirm();
    const { run, prompt } = useSensitiveAction();
    const [authenticators, setAuthenticators] = useState<Authenticator[] | null>(null);
    const [view, setView] = useState<View>({ step: "idle" });
    const [code, setCode] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const reload = () => listAuthenticators().then(setAuthenticators, (err) => setError(getErrorMessage(err)));
    useEffect(() => {
        const controller = new AbortController();
        listAuthenticators(controller.signal).then(setAuthenticators, (err) => {
            if (!controller.signal.aborted) setError(getErrorMessage(err));
        });
        return () => controller.abort();
    }, []);

    const totp = authenticators?.find((a) => a.type === "totp");
    const recovery = authenticators?.find((a): a is RecoveryCodesAuthenticator => a.type === "recovery_codes");

    async function act(action: () => Promise<void>) {
        setError(null);
        setNotice(null);
        setBusy(true);
        try {
            await action();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    }

    const startSetup = () => act(async () => {
        const setup = await run(getTotpSetup);
        if (setup === undefined) return; // confirmation annulée
        if (setup === null) return void reload();
        const qr = await QRCode.toDataURL(setup.totp_url, { margin: 1, width: 192 });
        setCode("");
        setView({ step: "setup", setup, qr });
    });

    async function confirmSetup(e: FormEvent) {
        e.preventDefault();
        const cleaned = code.replace(/\s+/g, "");
        if (!/^\d{6}$/.test(cleaned)) {
            setError("Saisissez les 6 chiffres affichés par l'application.");
            return;
        }
        await act(async () => {
            try {
                await run(() => activateTotp(cleaned));
            } catch (err) {
                if (isApiError(err) && err.status === 400) throw new Error("Code incorrect. Vérifiez l'heure de votre téléphone et réessayez.");
                throw err;
            }
            const codes = await getRecoveryCodes();
            setView({ step: "codes", codes: codes.unused_codes ?? [], fresh: true });
            await reload();
        });
    }

    const showCodes = () => act(async () => {
        const codes = await run(getRecoveryCodes);
        if (codes) setView({ step: "codes", codes: codes.unused_codes ?? [], fresh: false });
    });

    const regenerate = () => act(async () => {
        if (!(await confirm({ title: "Générer de nouveaux codes ?", description: "Les anciens codes de secours ne fonctionneront plus.", confirmLabel: "Générer" }))) return;
        const codes = await run(regenerateRecoveryCodes);
        if (!codes) return;
        setView({ step: "codes", codes: codes.unused_codes ?? [], fresh: true });
        await reload();
    });

    const disable = () => act(async () => {
        if (!(await confirm({ title: "Désactiver la double authentification ?", description: "Votre mot de passe suffira de nouveau pour vous connecter.", confirmLabel: "Désactiver", destructive: true }))) return;
        const done = await run(async () => { await deactivateTotp(); return true; });
        if (!done) return;
        setView({ step: "idle" });
        setNotice("Double authentification désactivée.");
        await reload();
    });

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-3">
                    <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl ${totp ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {totp ? <ShieldCheck className="size-5" /> : <Smartphone className="size-5" />}
                    </span>
                    <div>
                        <p className="text-sm font-semibold text-slate-900">
                            Double authentification{" "}
                            {authenticators && (
                                <span className={`ml-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${totp ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                                    {totp ? "Activée" : "Désactivée"}
                                </span>
                            )}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-600">
                            {totp
                                ? `Un code de votre application est demandé à chaque connexion.${recovery ? ` Codes de secours restants : ${recovery.unused_code_count} sur ${recovery.total_code_count}.` : ""}`
                                : "Ajoutez un code à 6 chiffres (Google Authenticator, Authy, 1Password…) en plus de votre mot de passe."}
                        </p>
                    </div>
                </div>
                {authenticators && view.step === "idle" && !totp && (
                    <button type="button" onClick={startSetup} disabled={busy} className={`${button} shrink-0 bg-blue-700 text-white hover:bg-blue-800`}>
                        Activer
                    </button>
                )}
            </div>

            {error && <FormMessage type="error">{error}</FormMessage>}
            {notice && <FormMessage type="success">{notice}</FormMessage>}
            {prompt}

            {view.step === "setup" && (
                <form onSubmit={confirmSetup} className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-[auto_1fr]" noValidate>
                    {/* eslint-disable-next-line @next/next/no-img-element -- image générée localement (data URL) */}
                    <img src={view.qr} alt="QR code à scanner avec votre application d'authentification" width={192} height={192}
                        className="mx-auto rounded-lg border border-slate-200 bg-white p-2" />
                    <div className="space-y-3">
                        <ol className="list-decimal space-y-1 pl-4 text-sm text-slate-700">
                            <li>Scannez ce QR code avec votre application d&apos;authentification.</li>
                            <li>Saisissez le code à 6 chiffres qu&apos;elle affiche.</li>
                        </ol>
                        <p className="text-xs text-slate-500">
                            Impossible de scanner ? Saisissez cette clé :{" "}
                            <code className="break-all rounded bg-white px-1.5 py-0.5 font-mono text-slate-800">{view.setup.secret}</code>
                        </p>
                        <TextField id="totp-code" label="Code à 6 chiffres" inputMode="numeric" autoComplete="one-time-code" maxLength={7}
                            value={code} onChange={(e) => setCode(e.target.value)} />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setView({ step: "idle" })} className={`${button} text-slate-600 hover:bg-white`}>Annuler</button>
                            <SubmitButton pending={busy}>Activer</SubmitButton>
                        </div>
                    </div>
                </form>
            )}

            {view.step === "codes" && <RecoveryCodes codes={view.codes} fresh={view.fresh} onClose={() => setView({ step: "idle" })} />}

            {totp && view.step === "idle" && (
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                    <button type="button" onClick={showCodes} disabled={busy} className={`${button} border border-slate-200 text-slate-700 hover:bg-slate-50`}>
                        <KeyRound className="size-4" /> Voir les codes de secours
                    </button>
                    <button type="button" onClick={regenerate} disabled={busy} className={`${button} border border-slate-200 text-slate-700 hover:bg-slate-50`}>
                        Générer de nouveaux codes
                    </button>
                    <button type="button" onClick={disable} disabled={busy} className={`${button} border border-red-200 text-red-700 hover:bg-red-50 sm:ml-auto`}>
                        <ShieldOff className="size-4" /> Désactiver
                    </button>
                </div>
            )}
        </div>
    );
}

function RecoveryCodes({ codes, fresh, onClose }: { codes: string[]; fresh: boolean; onClose: () => void }) {
    const [copied, setCopied] = useState(false);
    const text = codes.join("\n");

    const download = () => {
        const url = URL.createObjectURL(new Blob([`Codes de secours Lakisaye (un seul usage chacun)\n\n${text}\n`], { type: "text/plain" }));
        const link = Object.assign(document.createElement("a"), { href: url, download: "lakisaye-codes-de-secours.txt" });
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <p className="text-sm font-semibold text-slate-900">
                {fresh ? "Double authentification prête : gardez ces codes de secours" : "Vos codes de secours restants"}
            </p>
            <p className="text-xs text-slate-600">
                Chaque code permet une connexion si vous perdez votre téléphone, une seule fois. Rangez-les en lieu sûr (gestionnaire de mots de passe).
            </p>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {codes.map((c) => (
                    <li key={c} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-center font-mono text-sm tracking-wider text-slate-800">{c}</li>
                ))}
            </ul>
            <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => undefined)}
                    className={`${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
                    <Copy className="size-4" /> {copied ? "Copiés" : "Copier"}
                </button>
                <button type="button" onClick={download} className={`${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
                    <Download className="size-4" /> Télécharger
                </button>
                <button type="button" onClick={onClose} className={`${button} bg-blue-700 text-white hover:bg-blue-800 sm:ml-auto`}>
                    {fresh ? "J'ai rangé mes codes" : "Fermer"}
                </button>
            </div>
        </div>
    );
}
