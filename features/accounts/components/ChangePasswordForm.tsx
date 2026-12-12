"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { AllauthResponse } from "@/features/auth/types/auth-type";
import { getErrorMessage, isApiError } from "@/lib/api/errors";

import { changePasswordSchema, type ChangePasswordValues } from "../schemas";
import { changePassword } from "../services/accounts-service";
import { FormMessage, SubmitButton, TextField } from "./form-ui";

export function ChangePasswordForm() {
    const [serverError, setServerError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ChangePasswordValues>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: { current_password: "", new_password: "", confirm_password: "" },
    });

    const onSubmit = async (values: ChangePasswordValues) => {
        setServerError(null);
        setSuccess(false);
        try {
            await changePassword(values.current_password, values.new_password);
            reset();
            setSuccess(true);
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
            {success && <FormMessage type="success">Mot de passe modifié. Vous restez connecté.</FormMessage>}

            <TextField id="current_password" type="password" label="Mot de passe actuel"
                autoComplete="current-password" error={errors.current_password?.message}
                {...register("current_password")} />
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField id="new_password" type="password" label="Nouveau mot de passe"
                    autoComplete="new-password" error={errors.new_password?.message}
                    hint="8 caractères minimum, avec majuscule, chiffre et symbole."
                    {...register("new_password")} />
                <TextField id="confirm_password" type="password" label="Confirmer le nouveau mot de passe"
                    autoComplete="new-password" error={errors.confirm_password?.message}
                    {...register("confirm_password")} />
            </div>

            <div className="flex justify-end">
                <SubmitButton pending={isSubmitting}>Changer le mot de passe</SubmitButton>
            </div>
        </form>
    );
}
