"use client";

import { evaluatePasswordStrength } from "@/features/auth/components/authHelpers";
import { ArrowRight, AtSign, Mail, Lock, EyeOff, Eye, Check } from "lucide-react";
import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import Link from "next/link";
import { isApiError } from "@/lib/api/errors";
import { splitAllauthErrors } from "../../lib/allauth-errors";
import { registerSchema, type RegisterValues } from "../../shema/register-shema";
import { zodResolver } from "@hookform/resolvers/zod";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { GoogleLogo } from "@/components/googleLogo";
import { GitHubLogo } from "@/components/githubLogo";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { registerService } from "../../services/auth-service";
import { Spinner } from "@/components/ui/spinner";
import { saveAuthDraft } from "@/features/auth/components/authHelpers";
import { useRouter } from "next/navigation";

export default function RegisterForm() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        setFocus,
        control,
    } = useForm<RegisterValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            password: "",
            password2: "",
            username: "",
            email: "",
            terms: false,
        }
    });

    const password = useWatch({ control, name: "password" });
    const termsAccepted = useWatch({ control, name: "terms" });
    const strength = useMemo(() => evaluatePasswordStrength(password), [password]);


    async function onSubmit(data: RegisterValues) {
        if (submitting) return;
        setServerError(null);
        setSubmitting(true);
        // Vrai quand on part vers une autre page : le bouton reste « en cours » jusqu'au changement
        // (sinon un second clic relancerait la requête pendant le chargement de la page suivante).
        let leaving = false;
        try {
            const result = await registerService({ username: data.username, email: data.email, password: data.password, terms: data.terms });
            saveAuthDraft({ email: data.email, fullName: data.username });

            if (result.meta?.is_authenticated) {
                leaving = true;
                router.replace("/onboarding");
                return;
            }
            if (result.data?.flows?.some((flow) => flow.id === "verify_email" && flow.is_pending)) {
                leaving = true;
                router.push("/verify-email");
                return;
            }
            setServerError("Inscription impossible. Réessayez.");
        } catch (err: unknown) {
            // Compte créé, confirmation de l'e-mail en attente : allauth répond 401 avec l'étape « verify_email ».
            if (isApiError(err) && err.status === 401) {
                saveAuthDraft({ email: data.email, fullName: data.username });
                leaving = true;
                router.push("/verify-email");
                return;
            }

            // Erreurs du serveur (« nom déjà pris », « mot de passe trop courant »…) : sous le bon champ.
            const { fieldErrors, formError } = splitAllauthErrors(err, ["username", "email", "password", "terms"] as const);
            const fields = Object.keys(fieldErrors) as (keyof typeof fieldErrors)[];
            for (const field of fields) {
                setError(field, { type: "server", message: fieldErrors[field] });
            }
            if (fields.length) setFocus(fields[0]);
            setServerError(formError);
        } finally {
            if (!leaving) setSubmitting(false);
        }
    }

    return <>
        <div className="grid grid-cols-2 mt-4 gap-2.5">
            <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
                <GoogleLogo size={20} />
                <span>Google</span>
            </button>
            <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
                <GitHubLogo size={20} />
                <span>GitHub</span>
            </button>
        </div>

        <div className="relative my-4 flex items-center">
            <div className="grow border-t border-slate-200" />
            <span className="mx-3 shrink-0 text-[11px] font-medium text-slate-400">
                ou avec votre e-mail
            </span>
            <div className="grow border-t border-slate-200" />
        </div>



        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
            {serverError && <Alert variant="destructive" className="max-w-md">
                <AlertDescription>{serverError}</AlertDescription>
            </Alert>}

            <FieldGroup>
                <Field data-invalid={errors.username ? true : undefined}>
                    <FieldLabel htmlFor="username">Nom d&apos;utilisateur</FieldLabel>
                    <InputGroup>
                        <InputGroupInput {...register('username')} autoComplete="username" autoCapitalize="none" spellCheck={false} aria-invalid={errors.username ? true : undefined} id="username" placeholder="Username" />
                        <InputGroupAddon align="inline-start">
                            <AtSign className="text-muted-foreground" />
                        </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>{errors.username && errors.username.message}</FieldDescription>
                </Field>

                <Field data-invalid={errors.email ? true : undefined}>
                    <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
                    <InputGroup>
                        <InputGroupInput {...register('email')} aria-invalid={errors.email ? true : undefined} id="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="vous@domaine.com" />
                        <InputGroupAddon align="inline-start">
                            <Mail className="text-muted-foreground" />
                        </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>{errors.email && errors.email.message}</FieldDescription>
                </Field>

                <Field data-invalid={errors.password ? true : undefined}>
                    <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
                    <InputGroup>
                        <InputGroupInput
                            {...register('password')}
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            aria-invalid={errors.password ? true : undefined}
                            placeholder="Minimum 8 caractères"
                            autoComplete="new-password"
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
                    {password && (
                        <FieldDescription className="space-y-1.5">
                            <span className="flex items-center gap-1.5">
                                {[1, 2, 3, 4].map((step) => (
                                    <span
                                        key={step}
                                        className={`h-1.5 flex-1 rounded-full ${strength.score >= step ? strength.barClass : 'bg-slate-200'
                                            }`}
                                    />
                                ))}
                                <span className="ml-2 text-[11px] font-medium text-slate-600">
                                    {strength.label}
                                </span>
                            </span>
                            <span className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                                <span className={strength.checks.minLength ? 'text-emerald-700' : ''}>
                                    <Check className="mr-0.5 inline h-3 w-3" aria-hidden="true" />8+ car.
                                </span>
                                <span className={strength.checks.hasUpper ? 'text-emerald-700' : ''}>
                                    <Check className="mr-0.5 inline h-3 w-3" aria-hidden="true" />Majuscule
                                </span>
                                <span className={strength.checks.hasNumber ? 'text-emerald-700' : ''}>
                                    <Check className="mr-0.5 inline h-3 w-3" aria-hidden="true" />Chiffre
                                </span>
                                <span className={strength.checks.hasSymbol ? 'text-emerald-700' : ''}>
                                    <Check className="mr-0.5 inline h-3 w-3" aria-hidden="true" />Symbole
                                </span>
                            </span>
                        </FieldDescription>
                    )}
                    {errors.password && (
                        <p role="alert" className="text-sm text-destructive">{errors.password.message}</p>
                    )}
                </Field>

                <Field data-invalid={errors.password2 ? true : undefined}>
                    <FieldLabel htmlFor="password2">Confirmez votre mot de passe</FieldLabel>
                    <InputGroup>
                        <InputGroupInput
                            {...register('password2')}
                            aria-invalid={errors.password2 ? true : undefined}
                            id="password2"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Saisissez à nouveau le mot de passe"
                            autoComplete="new-password"
                        />
                    </InputGroup>
                    <FieldDescription>{errors.password2 && errors.password2.message}</FieldDescription>
                </Field>

                <Field orientation="horizontal" data-invalid={!!errors.terms}>
                    <Controller
                        control={control}
                        name="terms"
                        render={({ field }) => (
                            <Checkbox
                                id="terms"
                                name={field.name}
                                checked={field.value}
                                onCheckedChange={(checked) => field.onChange(checked === true)}
                                onBlur={field.onBlur}
                                inputRef={field.ref}
                                aria-invalid={!!errors.terms}
                                aria-labelledby="terms-label"
                                aria-describedby="terms-help"
                            />
                        )}
                    />
                    <FieldContent>
                        <FieldLabel id="terms-label" htmlFor="terms" className="block font-normal leading-snug">
                            J&apos;accepte les{" "}
                            {/* Nouvel onglet : le formulaire déjà rempli n'est pas perdu. */}
                            <Link href="/terms" target="_blank" className="font-semibold text-blue-600 hover:underline">
                                conditions d&apos;utilisation
                            </Link>{" "}
                            et la{" "}
                            <Link href="/privacy" target="_blank" className="font-semibold text-blue-600 hover:underline">
                                politique de confidentialité
                            </Link>{" "}
                            de Sangisa.
                        </FieldLabel>
                        <FieldDescription id="terms-help">
                            {errors.terms?.message ?? "Obligatoire pour créer votre compte."}
                        </FieldDescription>
                    </FieldContent>
                </Field>
            </FieldGroup>

            <Button
                type="submit"
                disabled={submitting || !termsAccepted}
                title={termsAccepted ? undefined : "Acceptez les conditions pour continuer"}
                variant="auth">
                {submitting && <Spinner />}
                S&apos;inscrire <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
        </form>
    </>
}