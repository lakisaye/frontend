'use client';

import { useEffect, useState } from "react";
import { loadAuthDraft, navigateTo } from "../authHelpers";
import { ArrowRight, RefreshCw } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";
import { resendVerificationEmail, verifyEmailCode } from "../../services/auth-service";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getErrorMessage } from "@/lib/api/errors";

type AllauthError = {
    message?: string;
    code?: string;
};

type AllauthBody = {
    status?: number;
    errors?: AllauthError[];
};

export default function FormVerifyEmail() {
    const router = useRouter();
    const [code, setCode] = useState("");
    const [serverError, setServerError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);
    const [cooldown, setCooldown] = useState(30);
    // Code annulé côté serveur (3 essais ratés, délai dépassé ou session perdue) : allauth répond 409.
    const [expired, setExpired] = useState(false);
    const email = loadAuthDraft().email;

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setServerError(null);
        setSuccessMessage(null);

        if (!/^\d{6}$/.test(code)) {
            setServerError("Veuillez saisir les 6 chiffres du code reçu.");
            return;
        }

        setSubmitting(true);
        try {
            await verifyEmailCode(code);
            setSuccessMessage("Adresse e-mail confirmée.");
            router.replace("/onboarding");
        } catch (err: unknown) {
            const thrown = err as { status?: number; data?: AllauthBody };
            if (thrown.status === 409) {
                setExpired(true);
                setCode("");
                return;
            }
            const messages = thrown.data?.errors?.map((item) => item.message).filter(Boolean);
            setServerError(
                thrown.status === 429
                    ? "Trop de tentatives. Patientez quelques minutes avant de réessayer."
                    : messages?.join(" ") || getErrorMessage(err)
            );
            setCode("");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleResend() {
        if (cooldown > 0 || resending) return;

        setServerError(null);
        setSuccessMessage(null);
        setResending(true);
        try {
            await resendVerificationEmail();
            setCooldown(30);
            setSuccessMessage(
                email
                    ? `Un nouveau code a été envoyé à ${email}.`
                    : "Un nouveau code a été envoyé."
            );
        } catch (err: unknown) {
            const thrown = err as { status?: number };
            if (thrown.status === 409) {
                setExpired(true);
                return;
            }
            setServerError(
                thrown.status === 429
                    ? "Veuillez patienter avant de demander un nouveau code."
                    : getErrorMessage(err)
            );
        } finally {
            setResending(false);
        }
    }

    if (expired) {
        return (
            <div className="mt-6 space-y-4">
                <Alert variant="destructive">
                    <AlertDescription>
                        Ce code n&apos;est plus valable (trop d&apos;essais ou délai dépassé).
                        Reconnectez-vous : un nouveau code vous sera envoyé automatiquement.
                    </AlertDescription>
                </Alert>
                {/* Rechargement complet : Next garde l'état des pages déjà visitées, on repart donc de zéro. */}
                <Button variant="auth" onClick={() => navigateTo("/login")}>
                    <span>Se reconnecter pour recevoir un nouveau code</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
            </div>
        );
    }

    return <>
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {serverError && (
                <Alert variant="destructive">
                    <AlertDescription>{serverError}</AlertDescription>
                </Alert>
            )}
            {successMessage && (
                <Alert>
                    <AlertDescription>{successMessage}</AlertDescription>
                </Alert>
            )}

            <div className="flex justify-center">
                <InputOTP
                    maxLength={6}
                    id="otp-verification"
                    required
                    value={code}
                    onChange={setCode}
                    disabled={submitting}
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
        </form>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs">
            <button
                type="button"
                disabled={cooldown > 0 || resending}
                onClick={handleResend}
                className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-blue-700 disabled:text-slate-400"
            >
                {resending
                    ? <Spinner className="size-3.5" />
                    : <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>
                    {cooldown > 0
                        ? `Renvoyer le code (${cooldown} s)`
                        : 'Renvoyer le code par e-mail'}
                </span>
            </button>

            <Link href="/register" className="font-medium text-slate-500 hover:text-slate-900">
                Modifier l&apos;e-mail
            </Link>
        </div>
    </>;
}