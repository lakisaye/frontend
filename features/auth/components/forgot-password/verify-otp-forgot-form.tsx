'use client';

import { AlertCircle, ArrowRight, CheckCircle2, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import {
    checkPasswordResetCode,
    isResetProcessMissing,
    requestPasswordReset,
} from "../../services/auth-service";

const RESEND_COOLDOWN_S = 30;

interface Props {
    email: string;
    /** Code validé par le backend. */
    onVerified: (code: string) => void;
    /** La demande a expiré : revenir à la saisie de l'email. */
    onRestart: () => void;
}

export default function VerifyOtpForgotForm({ email, onVerified, onRestart }: Props) {
    const [code, setCode] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_S);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (code.length !== 6) return;
        setError(null);
        setInfo(null);
        setSubmitting(true);

        let leaving = false;
        try {
            await checkPasswordResetCode(code);
            // On part vers /reset-password : le bouton reste « en cours » jusqu'au changement de page.
            leaving = true;
            onVerified(code);
        } catch (err) {
            if (isResetProcessMissing(err)) {
                setError("Cette demande a expiré ou a été utilisée trop de fois. Recommencez.");
            } else if (isApiError(err) && err.status === 400) {
                setError("Code incorrect. Vérifiez l'e-mail reçu et réessayez.");
            } else {
                setError(getErrorMessage(err));
            }
            setCode('');
        } finally {
            if (!leaving) setSubmitting(false);
        }
    };

    const handleResend = async () => {
        setError(null);
        setInfo(null);
        try {
            await requestPasswordReset(email);
            setInfo("Un nouveau code vient d'être envoyé.");
            setCooldown(RESEND_COOLDOWN_S);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    };

    return <form onSubmit={handleSubmit} className="text-center">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            Vérifiez votre boîte de réception
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Si un compte est associé à{' '}
            <strong className="font-semibold text-slate-900">{email}</strong>, un code
            à 6 chiffres valable 15 minutes vient de lui être envoyé.
        </p>

        {error && (
            <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-left text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                    {error}{' '}
                    {error.includes("Recommencez") && (
                        <button type="button" onClick={onRestart} className="font-semibold underline">
                            Saisir à nouveau mon e-mail
                        </button>
                    )}
                </span>
            </div>
        )}
        {info && <p role="status" className="mt-4 text-xs text-emerald-700">{info}</p>}

        <div className="mt-6 space-y-3">
            <div className="flex justify-center">
                <InputOTP
                    maxLength={6}
                    id="otp-verification"
                    value={code}
                    onChange={setCode}
                    disabled={submitting}
                    pattern="^[0-9]*$"
                    inputMode="numeric"
                    containerClassName="justify-center"
                    aria-label="Code de vérification à 6 chiffres"
                >
                    <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                    </InputOTPGroup>
                    <InputOTPSeparator className="mx-2" />
                    <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                    </InputOTPGroup>
                </InputOTP>
            </div>

            <Button type="submit" variant="auth" disabled={submitting || code.length !== 6}>
                {submitting && <Spinner />}
                <span>Valider et continuer</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <button
                type="button"
                disabled={cooldown > 0}
                onClick={() => void handleResend()}
                className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                    {cooldown > 0 ? `Renvoyer le code dans ${cooldown} s` : "Renvoyer le code"}
                </span>
            </button>
        </div>
    </form>;
}
