'use client';

import { AlertCircle, ArrowRight, Mail } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { getErrorMessage } from "@/lib/api/errors";

import { requestPasswordReset } from "../../services/auth-service";

const emailSchema = z.email("Veuillez saisir une adresse e-mail valide.");

export default function EnterEmailForgotForm({ onSent }: { onSent: (email: string) => void }) {
    const [email, setEmail] = useState('');
    const [fieldError, setFieldError] = useState<string | null>(null);
    const [serverError, setServerError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setServerError(null);

        const parsed = emailSchema.safeParse(email.trim());
        if (!parsed.success) {
            setFieldError(parsed.error.issues[0].message);
            return;
        }
        setFieldError(null);
        setSubmitting(true);

        try {
            await requestPasswordReset(parsed.data);
            onSent(parsed.data);
        } catch (error) {
            setServerError(getErrorMessage(error));
        } finally {
            setSubmitting(false);
        }
    };

    return <>
        <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
                Retrouver votre compte
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Indiquez l&apos;adresse e-mail liée à votre compte. Nous vous
                enverrons un code à 6 chiffres pour définir un nouveau mot de passe.
            </p>
        </div>

        {serverError && (
            <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
            </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Field>
                <FieldLabel htmlFor="email">Adresse e-mail du compte</FieldLabel>
                <InputGroup>
                    <InputGroupInput
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="vous@domaine.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        aria-invalid={fieldError ? true : undefined}
                        disabled={submitting}
                    />
                    <InputGroupAddon align="inline-start">
                        <Mail className="text-muted-foreground" />
                    </InputGroupAddon>
                </InputGroup>
                {fieldError && <FieldDescription className="text-rose-600">{fieldError}</FieldDescription>}
            </Field>

            <Button type="submit" variant="auth" disabled={submitting}>
                {submitting && <Spinner />}
                <span>Envoyer le code de vérification</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
        </form>
    </>;
}
