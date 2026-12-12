"use client";

import { useState } from "react";

import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { createSectionItem, deleteSectionItem, updateSectionItem } from "../../services/profiles-service";
import type { SectionKey } from "../../types";
import { applyServerErrors } from "@/components/forms/fields";

/** Création / modification / suppression d'un élément de section, avec gestion des erreurs. */
export function useSectionMutation<T extends { id: string }>(section: SectionKey, fields: readonly string[]) {
    const [serverError, setServerError] = useState<string | null>(null);
    const [deleting, setDeleting] = useState(false);

    async function save(
        id: string | undefined,
        data: object,
        setError: (name: never, error: { type: string; message: string }) => void,
    ): Promise<T | null> {
        setServerError(null);
        try {
            const result = id
                ? await updateSectionItem(section, id, data as never)
                : await createSectionItem(section, data as never);
            return result as unknown as T;
        } catch (error) {
            setServerError(applyServerErrors(getFieldErrors(error), fields, setError, getErrorMessage(error)));
            return null;
        }
    }

    async function remove(id: string): Promise<boolean> {
        setServerError(null);
        setDeleting(true);
        try {
            await deleteSectionItem(section, id);
            return true;
        } catch (error) {
            setServerError(getErrorMessage(error));
            return false;
        } finally {
            setDeleting(false);
        }
    }

    return { save, remove, serverError, deleting };
}
