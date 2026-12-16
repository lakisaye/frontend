'use client';

import { useState } from 'react';
import {
    AtSign,
    Eye,
    EyeOff,
    Lock,
} from 'lucide-react';
import Link from 'next/link';
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginPayload, loginSchema, type LoginValues } from '@/features/auth/shema/login-shema';
import { isApiError } from '@/lib/api/errors';
import { splitAllauthErrors } from '../../lib/allauth-errors';
import { loginService } from '../../services/auth-service';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { destinationAfterPasswordLogin } from '../../lib/after-login';


type AllauthBody = {
    status?: number;
    data?: { flows?: { id: string; is_pending?: boolean }[]; user?: { username?: string } };
    meta?: { is_authenticated?: boolean };
};

export default function LoginForm() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        setValue,
        setFocus,
        control,
    } = useForm<LoginValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { username: "", password: "", remember: false },
    });

    async function onSubmit(data: LoginValues) {
        setServerError(null);
        setSubmitting(true);
        // Vrai quand on part vers une autre page : le bouton reste « en cours » jusqu'au changement
        // (sinon un second clic relancerait la requête pendant le chargement de la page suivante).
        let leaving = false;

        try {
            const result = (await loginService(loginPayload(data))) as AllauthBody;

            if (result.meta?.is_authenticated) {
                // Onboarding, ?next= ou accueil ; en passant par « Enregistrer vos informations ? »
                // si ce compte n'est pas encore enregistré sur cet appareil.
                const next = new URLSearchParams(window.location.search).get("next");
                const destination = await destinationAfterPasswordLogin(result.data?.user?.username, next);
                leaving = true;
                router.replace(destination);
                return;
            }

            setServerError("Connexion impossible. Réessayez.");
        } catch (err: unknown) {
            // Compte créé mais e-mail pas encore confirmé : allauth répond 401 avec l'étape en attente.
            if (isApiError(err) && err.status === 401) {
                const body = err.data as AllauthBody | null;
                if (body?.data?.flows?.some((flow) => flow.id === "verify_email" && flow.is_pending)) {
                    leaving = true;
                    router.push("/verify-email");
                    return;
                }
                // Double authentification activée : le code est demandé sur /verify-2fa.
                if (body?.data?.flows?.some((flow) => flow.id === "mfa_authenticate" && flow.is_pending)) {
                    leaving = true;
                    const next = new URLSearchParams(window.location.search).get("next");
                    router.push(`/verify-2fa${next ? `?next=${encodeURIComponent(next)}` : ""}`);
                    return;
                }
            }

            // « Identifiant ou mot de passe incorrect » : message général (on ne dit pas lequel des deux est faux).
            const { fieldErrors, formError } = splitAllauthErrors(err, ["username"] as const);
            if (fieldErrors.username) setError("username", { type: "server", message: fieldErrors.username });
            setServerError(formError);

            // On vide seulement le mot de passe (sans effacer les messages) et on y replace le curseur.
            setValue("password", "");
            setFocus("password");
        } finally {
            if (!leaving) setSubmitting(false);
        }
    }

    return <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3.5">

        {serverError && <Alert variant="destructive" className="max-w-md">
            <AlertDescription>{serverError}</AlertDescription>
        </Alert>}

        <FieldGroup>
            <Field data-invalid={errors.username ? true : undefined}>
                <FieldLabel htmlFor="username">Nom d&apos;utilisateur ou e-mail</FieldLabel>
                <InputGroup>
                    <InputGroupInput
                        {...register('username')}
                        aria-invalid={errors.username ? true : undefined}
                        id="username"
                        placeholder="pseudo ou vous@domaine.com"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                    />
                    <InputGroupAddon align="inline-start">
                        <AtSign className="text-muted-foreground" />
                    </InputGroupAddon>
                </InputGroup>
                <FieldDescription>{errors.username && errors.username.message}</FieldDescription>
            </Field>

            <Field data-invalid={errors.password ? true : undefined}>
                <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
                <InputGroup>
                    <InputGroupInput
                        {...register('password')}
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Votre mot de passe"
                        autoComplete="current-password"
                        aria-invalid={errors.password ? true : undefined}
                    />
                    <InputGroupAddon>
                        <Lock />
                    </InputGroupAddon>
                    <InputGroupAddon align="inline-end">
                        <InputGroupButton
                            size="icon-xs"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                        >
                            {showPassword ? <EyeOff /> : <Eye />}
                        </InputGroupButton>
                    </InputGroupAddon>
                </InputGroup>
                <FieldDescription>{errors.password && errors.password.message}</FieldDescription>
            </Field>

            <Field orientation="horizontal">
                <Controller
                    control={control}
                    name="remember"
                    render={({ field }) => (
                        <Checkbox
                            id="remember"
                            name={field.name}
                            checked={field.value}
                            onCheckedChange={(checked) => field.onChange(checked === true)}
                            onBlur={field.onBlur}
                            inputRef={field.ref}
                            aria-labelledby="remember-label"
                        />
                    )}
                />
                <FieldLabel id="remember-label" htmlFor="remember">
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
