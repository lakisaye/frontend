'use client';

import { AlertCircle, ArrowRight, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { saveAuthDraft } from "../authHelpers";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

export default function EnterEmailForgotForm() {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cooldown, setCooldown] = useState(0);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!email.includes('@') || !email.includes('.')) {
            setError('Veuillez saisir une adresse e-mail valide.');
            return;
        }
        saveAuthDraft({ email: email.trim() });
        setSent(true);
        setCooldown(30);
    };

    return <>
        <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
                Retrouver votre compte
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Indiquez l&apos;adresse e-mail liée à votre profil Sangisa. Nous vous
                enverrons un lien pour définir un nouveau mot de passe.
            </p>
        </div>

        {error && (
            <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
            >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
            </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field>
                <FieldLabel htmlFor="email">Adresse e-mail du compte</FieldLabel>
                <InputGroup>
                    <InputGroupInput id="email" placeholder="vous@domaine.com" />
                    <InputGroupAddon align="inline-start">
                        <Mail className="text-muted-foreground" />
                    </InputGroupAddon>
                </InputGroup>
                {/* <FieldDescription>{errors.email && errors.email.message}</FieldDescription> */}
            </Field>

            <Button type="submit" variant="auth">
                <span>Envoyer le code de vérification</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
        </form>
    </>;
}