"use client";

import { Target } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import type { KeySkill } from "../../types";
import { DeleteButton } from "./DeleteButton";
import { ErrorBanner, FormActions, Input, Textarea } from "@/components/forms/fields";
import { Drawer } from "@/components/forms/Drawer";
import { useSectionMutation } from "./useSectionMutation";

const NAME_MAX = 80;
const DESCRIPTION_MAX = 300;

const schema = z.object({
    name: z.string().trim().min(1, "Indiquez la compétence clé").max(NAME_MAX, "80 caractères maximum"),
    description: z.string().trim().max(DESCRIPTION_MAX, "300 caractères maximum"),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["name", "description"] as const;

/** Compétence clé : saisie entièrement libre (aucune liste imposée). */
export function KeySkillDialog({ item, open, onClose, onSaved, onDeleted }: {
    item: KeySkill | null;
    open: boolean;
    onClose: () => void;
    onSaved: (item: KeySkill) => void;
    onDeleted: (id: string) => void;
}) {
    return (
        <Drawer open={open} onClose={onClose} icon={Target}
            title={item ? "Modifier la compétence clé" : "Ajouter une compétence clé"}
            description="Vos points forts, avec vos propres mots : ils apparaissent en tête de la vue d'ensemble.">
            {open && <KeySkillForm item={item} onClose={onClose} onSaved={onSaved} onDeleted={onDeleted} />}
        </Drawer>
    );
}

function KeySkillForm({ item, onClose, onSaved, onDeleted }: {
    item: KeySkill | null;
    onClose: () => void;
    onSaved: (item: KeySkill) => void;
    onDeleted: (id: string) => void;
}) {
    const { save, remove, serverError, deleting } = useSectionMutation<KeySkill>("key_skills", FIELDS);
    const { register, handleSubmit, watch, setError, formState: { errors, isSubmitting } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: { name: item?.name ?? "", description: item?.description ?? "" },
    });
    const description = watch("description") ?? "";

    const onSubmit = async (values: Values) => {
        const result = await save(item?.id, values, setError as never);
        if (result) {
            onSaved(result);
            onClose();
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && <ErrorBanner>{serverError}</ErrorBanner>}
            <Input id="ks-name" label="Compétence clé" maxLength={NAME_MAX} autoComplete="off"
                placeholder="Ex. Architecture d'API, Négociation commerciale, Pédagogie…"
                error={errors.name?.message} {...register("name")} />
            <Textarea id="ks-description" label="En quelques mots (facultatif)" rows={3} maxLength={DESCRIPTION_MAX}
                placeholder="Ce que vous apportez concrètement, avec un exemple ou un résultat."
                hint={`${description.length} / ${DESCRIPTION_MAX}`}
                error={errors.description?.message} {...register("description")} />
            <FormActions pending={isSubmitting} onCancel={onClose}
                extra={item && <DeleteButton pending={deleting} onConfirm={async () => {
                    if (await remove(item.id)) { onDeleted(item.id); onClose(); }
                }} />} />
        </form>
    );
}
