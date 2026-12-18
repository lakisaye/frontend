"use client";

import { useState } from "react";
import { Globe, Lock, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { applyServerErrors, ErrorBanner, FormActions, Input, Select, Textarea } from "@/components/forms/fields";
import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { CATEGORIES, COVER_TONES, JOIN_MODES } from "../constants";
import type { Collective, CollectiveCategory, CollectiveInput, CoverTone, JoinMode } from "../types";

const schema = z.object({
    name: z.string().trim().min(3, "3 caractères minimum").max(80, "80 caractères maximum"),
    tagline: z.string().trim().max(160, "160 caractères maximum"),
    description: z.string().trim().max(3000, "3 000 caractères maximum"),
    category: z.enum(Object.keys(CATEGORIES) as [CollectiveCategory, ...CollectiveCategory[]]),
    join_mode: z.enum(["open", "approval", "invite"]),
    cover_tone: z.enum(Object.keys(COVER_TONES) as [CoverTone, ...CoverTone[]]),
    rules: z.string().refine((v) => v.split("\n").filter((l) => l.trim()).length <= 10, "10 règles au maximum")
        .refine((v) => v.split("\n").every((l) => l.trim().length <= 200), "Chaque règle fait au plus 200 caractères"),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["name", "tagline", "description", "category", "join_mode", "cover_tone", "rules"] as const;
const JOIN_ICONS: Record<JoinMode, typeof Globe> = { open: Globe, approval: ShieldCheck, invite: Lock };

/** Création / modification d'un collectif. */
export function CollectiveForm({ collective, onSubmit, onCancel, submitLabel }: {
    collective?: Collective;
    onSubmit: (data: CollectiveInput) => Promise<void>;
    onCancel: () => void;
    submitLabel: string;
}) {
    const [technologies, setTechnologies] = useState<SelectedTechnology[]>(collective?.technologies ?? []);
    const [serverError, setServerError] = useState<string | null>(null);
    const { register, handleSubmit, setError, watch, setValue, formState: { errors, isSubmitting } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: collective?.name ?? "",
            tagline: collective?.tagline ?? "",
            description: collective?.description ?? "",
            category: collective?.category ?? "frameworks",
            join_mode: collective?.join_mode ?? "open",
            cover_tone: collective?.cover_tone ?? "blue",
            rules: (collective?.rules ?? []).join("\n"),
        },
    });
    const joinMode = watch("join_mode");
    const tone = watch("cover_tone");

    const submit = handleSubmit(async (values) => {
        setServerError(null);
        try {
            await onSubmit({
                ...values,
                rules: values.rules.split("\n").map((l) => l.trim()).filter(Boolean),
                technologies: technologies.map((t) => t.id),
            });
        } catch (err) {
            setServerError(applyServerErrors(getFieldErrors(err), FIELDS, setError, getErrorMessage(err)));
        }
    });

    return (
        <form onSubmit={submit} noValidate className="space-y-4">
            {serverError && <ErrorBanner>{serverError}</ErrorBanner>}
            <Input id="collective-name" label="Nom du collectif" placeholder="Ex. Django Kinshasa, Freelances tech RDC…"
                error={errors.name?.message} {...register("name")} />
            <Input id="collective-tagline" label="Accroche" placeholder="En une phrase : qui rassemblez-vous, autour de quoi ?"
                error={errors.tagline?.message} {...register("tagline")} />
            <Select id="collective-category" label="Catégorie" error={errors.category?.message} value={watch("category") ?? ""} onValueChange={(v) => setValue("category", v as Values["category"], { shouldDirty: true, shouldValidate: true })}>
                {(Object.entries(CATEGORIES) as [CollectiveCategory, string][]).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                ))}
            </Select>

            <fieldset>
                <legend className="text-sm font-medium text-slate-800">Adhésion</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                    {(Object.entries(JOIN_MODES) as [JoinMode, (typeof JOIN_MODES)[JoinMode]][]).map(([value, mode]) => {
                        const Icon = JOIN_ICONS[value];
                        const selected = joinMode === value;
                        return (
                            <label key={value} className={`cursor-pointer rounded-xl border p-3 text-xs transition-colors ${selected ? "border-blue-600 bg-blue-50/60 ring-1 ring-blue-600" : "border-slate-200 hover:border-slate-300"}`}>
                                <input type="radio" value={value} className="sr-only" {...register("join_mode")} />
                                <span className="flex items-center gap-1.5 font-semibold text-slate-900"><Icon className="size-3.5" aria-hidden="true" />{mode.label}</span>
                                <span className="mt-1 block leading-snug text-slate-500">{mode.description}</span>
                            </label>
                        );
                    })}
                </div>
            </fieldset>

            <fieldset>
                <legend className="text-sm font-medium text-slate-800">Couleur de couverture</legend>
                <div className="mt-2 flex gap-2">
                    {(Object.entries(COVER_TONES) as [CoverTone, (typeof COVER_TONES)[CoverTone]][]).map(([value, t]) => (
                        <button key={value} type="button" onClick={() => setValue("cover_tone", value)} aria-pressed={tone === value} aria-label={t.label}
                            className={`size-8 rounded-full bg-gradient-to-br ${t.cover} ring-offset-2 transition ${tone === value ? "ring-2 ring-blue-600" : "hover:scale-105"}`} />
                    ))}
                </div>
            </fieldset>

            <TechnologyPicker value={technologies} onChange={setTechnologies} max={10} label="Technologies (facultatif)"
                placeholder="Django, Flutter, PostgreSQL…" />
            <Textarea id="collective-description" label="Présentation" rows={4}
                placeholder="Ce que vous partagez, à qui s'adresse le collectif, vos rendez-vous…"
                error={errors.description?.message} {...register("description")} />
            <Textarea id="collective-rules" label="Règles" rows={3} hint="Une règle par ligne (10 au maximum)."
                placeholder={"Restez bienveillants\nPas d'auto-promotion sans contexte"} error={errors.rules?.message} {...register("rules")} />
            <FormActions pending={isSubmitting} onCancel={onCancel} submitLabel={submitLabel} />
        </form>
    );
}
