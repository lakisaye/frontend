"use client";

import { Trophy } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { ACHIEVEMENT_KINDS } from "../../constants";
import type { Achievement } from "../../types";
import { DeleteButton } from "./DeleteButton";
import { DateField, ErrorBanner, FormActions, Input, Select, Textarea } from "@/components/forms/fields";
import { Drawer } from "@/components/forms/Drawer";
import { useSectionMutation } from "./useSectionMutation";

const DESCRIPTION_MAX = 1000;
const thisYear = new Date().getFullYear();

const schema = z.object({
    kind: z.enum(["achievement", "award", "publication", "other"]),
    title: z.string().trim().min(1, "Indiquez l'intitulé").max(150, "150 caractères maximum"),
    issuer: z.string().trim().max(150, "150 caractères maximum"),
    year: z.string().regex(/^\d{4}$/, "Indiquez l'année"),
    url: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "Adresse invalide (https://…)" }).max(300)]),
    description: z.string().trim().max(DESCRIPTION_MAX, "1 000 caractères maximum"),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["kind", "title", "issuer", "year", "url", "description"] as const;

export function AchievementDialog({ item, open, onClose, onSaved, onDeleted }: {
    item: Achievement | null;
    open: boolean;
    onClose: () => void;
    onSaved: (item: Achievement) => void;
    onDeleted: (id: string) => void;
}) {
    return (
        <Drawer open={open} onClose={onClose} icon={Trophy} size="lg"
            title={item ? "Modifier la réalisation" : "Ajouter une réalisation"}
            description="Projets marquants, prix, interventions : ce qui vous distingue.">
            {open && <AchievementForm item={item} onClose={onClose} onSaved={onSaved} onDeleted={onDeleted} />}
        </Drawer>
    );
}

function AchievementForm({ item, onClose, onSaved, onDeleted }: {
    item: Achievement | null;
    onClose: () => void;
    onSaved: (item: Achievement) => void;
    onDeleted: (id: string) => void;
}) {
    const { save, remove, serverError, deleting } = useSectionMutation<Achievement>("achievements", FIELDS);
    const { register, handleSubmit, watch, setValue, setError, formState: { errors, isSubmitting, isSubmitted } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            kind: item?.kind ?? "achievement",
            title: item?.title ?? "",
            issuer: item?.issuer ?? "",
            year: item ? String(item.year) : "",
            url: item?.url ?? "",
            description: item?.description ?? "",
        },
    });
    const kind = ACHIEVEMENT_KINDS.find((k) => k.value === watch("kind")) ?? ACHIEVEMENT_KINDS[0];
    const description = watch("description") ?? "";

    const onSubmit = async (values: Values) => {
        const result = await save(item?.id, { ...values, year: Number(values.year) }, setError as never);
        if (result) {
            onSaved(result);
            onClose();
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError && <ErrorBanner>{serverError}</ErrorBanner>}
            <Select id="ach-kind" label="Type" error={errors.kind?.message} value={watch("kind")}
                onValueChange={(v) => setValue("kind", v as Values["kind"], { shouldDirty: true })}>
                {ACHIEVEMENT_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
            </Select>
            <Input id="ach-title" label="Réalisation / accomplissement / distinction" placeholder={kind.placeholder}
                error={errors.title?.message} {...register("title")} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_11rem]">
                <Input id="ach-issuer" label="Entreprise / association (facultatif)" placeholder="Ex. Orange Digital Center"
                    error={errors.issuer?.message} {...register("issuer")} />
                <DateField id="ach-year" mode="year" label="Année" placeholder="Choisir" min="1950" max={String(thisYear)}
                    value={watch("year")} onChange={(v) => setValue("year", v, { shouldDirty: true, shouldValidate: isSubmitted })}
                    error={errors.year?.message} />
            </div>
            <Input id="ach-url" type="url" label="Lien de preuve (facultatif)" placeholder="https://… (article, certificat, vidéo)"
                error={errors.url?.message} {...register("url")} />
            <Textarea id="ach-description" label="Description (facultatif)" rows={4} maxLength={DESCRIPTION_MAX}
                placeholder="Le contexte, votre rôle et l'impact obtenu (chiffres à l'appui si possible)."
                hint={`${description.length} / ${DESCRIPTION_MAX}`}
                error={errors.description?.message} {...register("description")} />
            <FormActions pending={isSubmitting} onCancel={onClose}
                extra={item && <DeleteButton pending={deleting} onConfirm={async () => {
                    if (await remove(item.id)) { onDeleted(item.id); onClose(); }
                }} />} />
        </form>
    );
}
