"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useSession } from "@/features/auth/components/SessionProvider";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { accountInfoSchema, type AccountInfoValues } from "../schemas";
import { updateMe } from "../services/accounts-service";
import type { Me } from "../types";
import { FormMessage, SubmitButton, TextField } from "./form-ui";

export function AccountInfoForm({ me, onSaved }: { me: Me; onSaved: (me: Me) => void }) {
    const { refresh } = useSession();
    const [serverError, setServerError] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);

    const {
        register,
        handleSubmit,
        setError,
        reset,
        formState: { errors, isSubmitting, isDirty },
    } = useForm<AccountInfoValues>({
        resolver: zodResolver(accountInfoSchema),
        defaultValues: { first_name: me.first_name ?? "", last_name: me.last_name ?? "" },
    });

    const onSubmit = async (values: AccountInfoValues) => {
        setServerError(null);
        setSaved(false);
        try {
            const updated = await updateMe(values);
            reset({ first_name: updated.first_name ?? "", last_name: updated.last_name ?? "" });
            onSaved(updated);
            setSaved(true);
            await refresh(); // met à jour le nom affiché dans la Navbar
        } catch (error) {
            const fields = getFieldErrors(error);
            for (const [field, message] of Object.entries(fields)) {
                if (field === "first_name" || field === "last_name") {
                    setError(field, { type: "server", message });
                }
            }
            if (Object.keys(fields).length === 0) setServerError(getErrorMessage(error));
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && <FormMessage type="error">{serverError}</FormMessage>}
            {saved && !isDirty && <FormMessage type="success">Informations enregistrées.</FormMessage>}

            <div className="grid gap-4 sm:grid-cols-2">
                <TextField id="username" label="Nom d'utilisateur" value={`@${me.username}`} readOnly
                    hint="Identifiant public, non modifiable." />
                <TextField id="email" label="Adresse e-mail" value={me.email} readOnly
                    hint="Le changement d'e-mail arrivera dans une prochaine version." />
                <TextField id="first_name" label="Prénom" autoComplete="given-name"
                    error={errors.first_name?.message} {...register("first_name")} />
                <TextField id="last_name" label="Nom" autoComplete="family-name"
                    error={errors.last_name?.message} {...register("last_name")} />
            </div>

            <div className="flex justify-end">
                <SubmitButton pending={isSubmitting}>Enregistrer</SubmitButton>
            </div>
        </form>
    );
}
