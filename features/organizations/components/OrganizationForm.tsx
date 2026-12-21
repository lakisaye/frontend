"use client";

import { useState } from "react";
import { Globe, Lock } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { applyServerErrors, ErrorBanner, FormActions, Input, Select, Textarea } from "@/components/forms/fields";
import { Checkbox } from "@/components/ui/checkbox";
import { TechnologyPicker, type SelectedTechnology } from "@/features/technologies";
import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { ORGANIZATION_KINDS, ORGANIZATION_SIZES, SLUG_PATTERN, slugify } from "../constants";
import type { Organization, OrganizationInput, OrganizationKind } from "../types";

const currentYear = new Date().getFullYear();

const schema = z.object({
    name: z.string().trim().min(1, "Le nom est obligatoire.").max(100, "100 caractères maximum"),
    slug: z.string().trim().toLowerCase().regex(SLUG_PATTERN, "2 à 39 caractères : minuscules, chiffres et tirets (pas en début ni en fin)."),
    kind: z.enum(Object.keys(ORGANIZATION_KINDS) as [OrganizationKind, ...OrganizationKind[]]),
    tagline: z.string().trim().max(160, "160 caractères maximum"),
    description: z.string().trim().max(3000, "3 000 caractères maximum"),
    website: z.union([z.literal(""), z.url({ protocol: /^https?$/, error: "Adresse web invalide (http ou https)." })]),
    location: z.string().trim().max(100, "100 caractères maximum"),
    size: z.string(),
    founded_year: z.string().refine(
        (v) => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1800 && Number(v) <= currentYear),
        `Année entre 1800 et ${currentYear}.`,
    ),
    visibility: z.enum(["public", "private"]),
    accepts_requests: z.boolean(),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["name", "slug", "kind", "tagline", "description", "website", "location", "size", "founded_year", "visibility", "accepts_requests"] as const;

const VISIBILITIES = [
    { value: "public", label: "Publique", icon: Globe, description: "Visible par tous, y compris sans compte. On rejoint sur invitation ou sur demande." },
    { value: "private", label: "Privée", icon: Lock, description: "Visible uniquement par ses membres et les personnes invitées. On rejoint sur invitation." },
] as const;

/** Formulaire de création / modification d'une organisation. */
export function OrganizationForm({ organization, onSubmit, onCancel, submitLabel }: {
    organization?: Organization;
    onSubmit: (data: OrganizationInput) => Promise<void>;
    onCancel: () => void;
    submitLabel: string;
}) {
    const isEdit = Boolean(organization);
    const [technologies, setTechnologies] = useState<SelectedTechnology[]>(organization?.technologies ?? []);
    const [slugTouched, setSlugTouched] = useState(isEdit);
    const [serverError, setServerError] = useState<string | null>(null);
    const [techError, setTechError] = useState<string | undefined>();

    const { register, handleSubmit, setValue, setError, watch, formState: { errors, isSubmitting } } = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: organization?.name ?? "",
            slug: organization?.slug ?? "",
            kind: organization?.kind ?? "company",
            tagline: organization?.tagline ?? "",
            description: organization?.description ?? "",
            website: organization?.website ?? "",
            location: organization?.location ?? "",
            size: organization?.size ?? "",
            founded_year: organization?.founded_year ? String(organization.founded_year) : "",
            visibility: organization?.visibility ?? "public",
            accepts_requests: organization?.accepts_requests ?? true,
        },
    });
    const description = watch("description") ?? "";
    const slug = watch("slug");
    const visibility = watch("visibility");

    const nameField = register("name", {
        onChange: (event) => {
            if (!slugTouched) setValue("slug", slugify(event.target.value), { shouldValidate: false });
        },
    });

    const submit = async (values: Values) => {
        setServerError(null);
        setTechError(undefined);
        try {
            await onSubmit({
                ...values,
                size: values.size as OrganizationInput["size"],
                founded_year: values.founded_year ? Number(values.founded_year) : null,
                technologies: technologies.map((t) => t.id),
            });
        } catch (error) {
            const fields = getFieldErrors(error);
            if (fields.technologies) setTechError(fields.technologies);
            setServerError(applyServerErrors(fields, [...FIELDS, "technologies"], setError, getErrorMessage(error)));
        }
    };

    return (
        <form onSubmit={handleSubmit(submit)} className="space-y-5" noValidate>
            {serverError && <ErrorBanner>{serverError}</ErrorBanner>}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input id="org-name" label="Nom" placeholder="Ex. KivuTech Labs" autoComplete="organization"
                    error={errors.name?.message} {...nameField} />
                <Input id="org-slug" label="Identifiant" placeholder="kivutech"
                    error={errors.slug?.message}
                    hint={<>Adresse : <span className="font-mono">/organizations/{slug || "identifiant"}</span></>}
                    {...register("slug", { onChange: () => setSlugTouched(true) })} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select id="org-kind" label="Type" error={errors.kind?.message} value={watch("kind") ?? ""} onValueChange={(v) => setValue("kind", v as Values["kind"], { shouldDirty: true, shouldValidate: true })}>
                    {(Object.entries(ORGANIZATION_KINDS) as [OrganizationKind, { label: string }][]).map(([value, { label }]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </Select>
                <Select id="org-size" label="Taille" error={errors.size?.message} value={watch("size") ?? ""} onValueChange={(v) => setValue("size", v as Values["size"], { shouldDirty: true, shouldValidate: true })}>
                    <option value="">Non précisée</option>
                    {ORGANIZATION_SIZES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </Select>
            </div>

            <Input id="org-tagline" label="Accroche" placeholder="Ex. Des API de paiement pour l'Afrique centrale"
                error={errors.tagline?.message} {...register("tagline")} />
            <Textarea id="org-description" label="Description" rows={5}
                placeholder="Mission, produits, culture technique, ce que vous cherchez…"
                error={errors.description?.message} hint={`${description.length} / 3 000`} {...register("description")} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Input id="org-website" label="Site web" type="url" placeholder="https://…" inputMode="url"
                    error={errors.website?.message} {...register("website")} />
                <Input id="org-location" label="Localisation" placeholder="Ex. Goma, RDC"
                    error={errors.location?.message} {...register("location")} />
                <Input id="org-founded" label="Année de création" inputMode="numeric" placeholder={String(currentYear)}
                    error={errors.founded_year?.message} {...register("founded_year")} />
            </div>

            <TechnologyPicker label="Stack technique" value={technologies} onChange={setTechnologies} max={20}
                placeholder="Ajouter des technologies" error={techError} />

            <fieldset>
                <legend className="text-sm font-medium text-slate-800">Visibilité</legend>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {VISIBILITIES.map(({ value, label, icon: Icon, description: text }) => (
                        <label key={value}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${visibility === value ? "border-blue-500 bg-blue-50/50 ring-2 ring-blue-500/20" : "border-slate-200 hover:bg-slate-50"}`}>
                            <input type="radio" value={value} className="mt-1 size-4 accent-blue-700" {...register("visibility")} />
                            <span>
                                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                                    <Icon className="size-3.5" aria-hidden="true" /> {label}
                                </span>
                                <span className="mt-0.5 block text-xs text-slate-500">{text}</span>
                            </span>
                        </label>
                    ))}
                </div>
            </fieldset>

            {visibility === "public" && <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
                <Checkbox className="mt-0.5" checked={Boolean(watch("accepts_requests"))} onCheckedChange={(checked) => setValue("accepts_requests", checked, { shouldDirty: true })} />
                <span>
                    <span className="block text-sm font-medium text-slate-800">Accepter les demandes d&apos;adhésion</span>
                    <span className="block text-xs text-slate-500">Les membres peuvent demander à rejoindre ; un administrateur valide. Sinon, sur invitation uniquement.</span>
                </span>
            </label>}

            <FormActions pending={isSubmitting} onCancel={onCancel} submitLabel={submitLabel} />
        </form>
    );
}
