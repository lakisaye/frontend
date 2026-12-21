"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { AllauthResponse } from "@/features/auth/types/auth-type";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { useSession } from "@/features/auth/components/SessionProvider";

import { passwordSchemaFor, type ChangePasswordValues } from "../schemas";
import { changePassword } from "../services/accounts-service";
import { FormMessage, SubmitButton, TextField } from "./form-ui";

export function ChangePasswordForm() {
    const { user, refresh } = useSession();
    // Compte créé avec Google / GitHub : pas encore de mot de passe, on en définit un.
    const hasPassword = user?.has_usable_password ?? true;
    const [serverError, setServerError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ChangePasswordValues>({
        resolver: zodResolver(passwordSchemaFor(hasPassword)),
        defaultValues: { current_password: "", new_password: "", confirm_password: "" },
    });

    const onSubmit = async (values: ChangePasswordValues) => {
        setServerError(null);
        setSuccess(false);
        try {
            await changePassword(hasPassword ? values.current_password : "", values.new_password);
            reset();
            setSuccess(true);
            if (!hasPassword) await refresh();
        } catch (error) {
            const body = isApiError(error) ? (error.data as AllauthResponse | null) : null;
            const items = body?.errors ?? [];
            let mapped = false;
            for (const item of items) {
                if (item.param === "current_password" || item.param === "new_password") {
                    setError(item.param, { type: "server", message: item.message });
                    mapped = true;
                }
            }
            if (!mapped) setServerError(getErrorMessage(error));
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && <FormMessage type="error">{serverError}</FormMessage>}
            {success && <FormMessage type="success">{hasPassword ? "Mot de passe modifié." : "Mot de passe enregistré."} Vous restez connecté.</FormMessage>}

            {hasPassword ? (
                <TextField id="current_password" type="password" label="Mot de passe actuel"
                    autoComplete="current-password" error={errors.current_password?.message}
                    {...register("current_password")} />
            ) : (
                <p className="text-sm text-slate-600">
                    Vous vous connectez avec Google ou GitHub. Définissez un mot de passe pour pouvoir aussi
                    vous connecter avec votre e-mail.
                </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField id="new_password" type="password" label="Nouveau mot de passe"
                    autoComplete="new-password" error={errors.new_password?.message}
                    hint="8 caractères minimum, avec majuscule, chiffre et symbole."
                    {...register("new_password")} />
                <TextField id="confirm_password" type="password" label="Confirmer le nouveau mot de passe"
                    autoComplete="new-password" error={errors.confirm_password?.message}
                    {...register("confirm_password")} />
            </div>

            <div className="flex justify-end">
                <SubmitButton pending={isSubmitting}>{hasPassword ? "Changer le mot de passe" : "Définir un mot de passe"}</SubmitButton>
            </div>
        </form>
    );
}
