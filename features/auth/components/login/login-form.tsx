'use client';

import { useState } from 'react';
import {
    AtSign,
    Eye,
    EyeOff,
    Lock,
} from 'lucide-react';
import Link from 'next/link';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from '@/features/auth/shema/login-shema';
import { loginService } from '../../services/auth-service';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { DEFAULT_AUTHENTICATED_ROUTE, safeNextPath } from '@/lib/auth/redirect';


type AllauthError = {
    message?: string;
    code?: string;
    param?: string;
};

type AllauthBody = {
    status?: number;
    errors?: AllauthError[];
    data?: {
        flows?: { id: string; is_pending?: boolean }[];
    };
    meta?: {
        is_authenticated?: boolean;
    };
};

export default function LoginForm() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        reset
    } = useForm({
        resolver: zodResolver(loginSchema),
    });

    async function onSubmit(data: { username: string; password: string }) {
        setServerError(null);
        setSubmitting(true);

        try {
            const result = (await loginService(data)) as AllauthBody;

            if (result.meta?.is_authenticated) {
                // Retour vers la page privée demandée avant la connexion (?next=), sinon l'accueil.
                const next = new URLSearchParams(window.location.search).get("next");
                router.replace(safeNextPath(next) ?? DEFAULT_AUTHENTICATED_ROUTE);
                return;
            }

            setServerError("Connexion impossible.");
        } catch (err: unknown) {
            const thrown = err as { status?: number; data?: AllauthBody };
            const body = thrown.data;
            const status = thrown.status ?? body?.status;

            if (status === 400 && Array.isArray(body?.errors)) {
                const messages: string[] = [];

                for (const item of body.errors) {
                    const message = item.message ?? "Valeur invalide.";

                    if (item.param === "username" || item.param === "password") {
                        setError(item.param, { type: "server", message });
                    } else {
                        messages.push(message);
                    }
                }

                if (messages.length > 0) {
                    setServerError(messages.join(" "));
                }
                return;
            }

            if (status === 401) {
                const flows = body?.data?.flows ?? [];
                const verificationPending = flows.some(
                    (flow) => flow.id === "verify_email" && flow.is_pending
                );

                if (verificationPending) {
                    router.push("/verify-email");
                    return;
                }

                setServerError("Identifiants incorrects.");
                return;
            }

            setServerError("Une erreur est survenue.");
        } finally {
            reset((prev) => ({ ...prev, password: "" }));
            setSubmitting(false);
        }
    }

    return <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3.5">

        {serverError && <Alert variant="destructive" className="max-w-md">
            <AlertDescription>{serverError}</AlertDescription>
        </Alert>}

        <FieldGroup>
            <Field data-invalid={errors.username ? true : undefined}>
                <FieldLabel htmlFor="username">Nom d&apos;utilisateur</FieldLabel>
                <InputGroup>
                    <InputGroupInput {...register('username')} aria-invalid={errors.username ? true : undefined} id="username" placeholder="Username" />
                    <InputGroupAddon align="inline-start">
                        <AtSign className="text-muted-foreground" />
                    </InputGroupAddon>
                </InputGroup>
                <FieldDescription>{errors.username && errors.username.message}</FieldDescription>
            </Field>

            <Field>
                <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
                <InputGroup>
                    <InputGroupInput
                        {...register('password')}
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Votre mot de passe"
                        autoComplete="off"
                    />
                    <InputGroupAddon>
                        <Lock />
                    </InputGroupAddon>
                    <InputGroupAddon align="inline-end">
                        <InputGroupButton
                            size="icon-xs"
                            onClick={() => setShowPassword((v) => !v)}
                        >
                            {showPassword ? <EyeOff /> : <Eye />}
                        </InputGroupButton>
                    </InputGroupAddon>
                </InputGroup>

            </Field>

            <Field orientation="horizontal">
                <Checkbox
                    id="terms"
                    defaultChecked={false}
                />
                <FieldLabel htmlFor="terms">
                    Se souvenir de moi
                </FieldLabel>
            </Field>
        </FieldGroup>

        <Button
            type="submit"
            disabled={submitting}
            variant="auth">
            {submitting && <Spinner />}
            Se connecter
        </Button>

        <div className="pt-1 text-center">
            <Link
                href="/forgot-password"
                className="text-xs font-medium text-blue-600 hover:underline"
            >
                Mot de passe oublié ?
            </Link>
        </div>
    </form>
}
