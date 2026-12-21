"use client";

import { Lightbulb } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { GENERAL_SKILL_CATEGORIES, GENERAL_SKILL_LEVELS, generalSkillLevel } from "../../constants";
import type { GeneralSkill, GeneralSkillLevel } from "../../types";
import { DeleteButton } from "./DeleteButton";
import { LevelMeter } from "./LevelMeter";
import { ErrorBanner, FormActions, Input, Select, Textarea } from "@/components/forms/fields";
import { Drawer } from "@/components/forms/Drawer";
import { Slider } from "@/components/ui/slider";
import { useSectionMutation } from "./useSectionMutation";

const DESCRIPTION_MAX = 500;

const schema = z.object({
    name: z.string().trim().min(1, "Indiquez la compétence").max(80, "80 caractères maximum"),
    category: z.enum(["it", "management", "communication", "leadership", "methodology", "business", "design", "language", "other"]),
    level: z.number().int().min(1).max(5),
    description: z.string().trim().max(DESCRIPTION_MAX, "500 caractères maximum"),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["name", "category", "level", "description"] as const;

export function GeneralSkillDialog({ item, open, onClose, onSaved, onDeleted }: {
    item: GeneralSkill | null;
    open: boolean;
    onClose: () => void;
    onSaved: (item: GeneralSkill) => void;
    onDeleted: (id: string) => void;
}) {
    return (
        <Drawer open={open} onClose={onClose} icon={Lightbulb} size="lg"
            title={item ? "Modifier la compétence" : "Ajouter une compétence générale"}
            description="Savoir-faire transverses : gestion, communication, langues, méthodes…">
            {open && <GeneralSkillForm item={item} onClose={onClose} onSaved={onSaved} onDeleted={onDeleted} />}
        </Drawer>
    );
}

function GeneralSkillForm({ item, onClose, onSaved, onDeleted }: {
    item: GeneralSkill | null;
    onClose: () => void;
    onSaved: (item: GeneralSkill) => void;
    onDeleted: (id: string) => void;
}) {
    const { save, remove, serverError, deleting } = useSectionMutation<GeneralSkill>("general_skills", FIELDS);
    const { register, handleSubmit, watch, setValue, setError, formState: { errors, isSubmitting } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: item?.name ?? "",
            category: item?.category ?? "other",
            level: item?.level ?? 3,
            description: item?.description ?? "",
        },
    });
    const level = generalSkillLevel(watch("level"));
    const description = watch("description") ?? "";

    const onSubmit = async (values: Values) => {
        const result = await save(item?.id, values, setError as never);
        if (result) {
            onSaved(result);
            onClose();
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {serverError && <ErrorBanner>{serverError}</ErrorBanner>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_14rem]">
                <Input id="gs-name" label="Compétence" placeholder="Ex. Gestion de projet, Anglais, Négociation…"
                    error={errors.name?.message} {...register("name")} />
                <Select id="gs-category" label="Catégorie" error={errors.category?.message} value={watch("category")}
                    onValueChange={(v) => setValue("category", v as Values["category"], { shouldDirty: true })}>
                    {GENERAL_SKILL_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </Select>
            </div>

            <fieldset className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                <legend id="gs-level-label" className="sr-only">Estimez votre niveau</legend>
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="text-sm font-medium text-slate-800" aria-hidden="true">Estimez votre niveau</p>
                        <p className="mt-0.5 text-xs text-slate-500" aria-live="polite">{level.hint}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-2 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-slate-200">
                        <LevelMeter level={level.value} /> {level.label}
                    </span>
                </div>
                <Slider min={1} max={5} step={1} value={watch("level")}
                    onValueChange={(v) => setValue("level", (Array.isArray(v) ? v[0] : v) as GeneralSkillLevel, { shouldDirty: true })}
                    thumbLabel="Estimez votre niveau" valueText={(v) => generalSkillLevel(v).label} className="pt-1" />
                <ol className="grid grid-cols-5 text-[11px] text-slate-500" aria-hidden="true">
                    {GENERAL_SKILL_LEVELS.map((l, i) => (
                        <li key={l.value} className={i === 0 ? "text-left" : i === 4 ? "text-right" : "text-center"}>
                            <button type="button" tabIndex={-1} onClick={() => setValue("level", l.value, { shouldDirty: true })}
                                className={l.value === level.value ? "font-semibold text-blue-700" : "hover:text-slate-800"}>
                                {l.label}
                            </button>
                        </li>
                    ))}
                </ol>
            </fieldset>

            <Textarea id="gs-description" label="Description (facultatif)" rows={4} maxLength={DESCRIPTION_MAX}
                placeholder="Contexte, résultats obtenus, exemples concrets…"
                hint={`${description.length} / ${DESCRIPTION_MAX}`}
                error={errors.description?.message} {...register("description")} />

            <FormActions pending={isSubmitting} onCancel={onClose}
                extra={item && <DeleteButton pending={deleting} onConfirm={async () => {
                    if (await remove(item.id)) { onDeleted(item.id); onClose(); }
                }} />} />
        </form>
    );
}
