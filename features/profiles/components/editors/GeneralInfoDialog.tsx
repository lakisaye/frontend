"use client";

import { UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { getErrorMessage, getFieldErrors } from "@/lib/api/errors";

import { BANNER_TONES } from "../../constants";
import { updateMyProfile } from "../../services/profiles-service";
import type { BannerTone, Profile } from "../../types";
import { Drawer } from "@/components/forms/Drawer";
import { applyServerErrors, ErrorBanner, FormActions, Input, Textarea } from "@/components/forms/fields";
import { Checkbox } from "@/components/ui/checkbox";

const schema = z.object({
    headline: z.string().trim().max(120, "120 caractères maximum"),
    company: z.string().trim().max(120, "120 caractères maximum"),
    location: z.string().trim().max(100, "100 caractères maximum"),
    bio: z.string().trim().max(2000, "2 000 caractères maximum"),
    banner_tone: z.enum(["blue", "orange", "emerald", "slate", "violet"]),
    open_to_opportunities: z.boolean(),
});
type Values = z.infer<typeof schema>;
const FIELDS = ["headline", "company", "location", "bio", "banner_tone", "open_to_opportunities"] as const;

export function GeneralInfoDialog({ profile, open, onClose, onSaved }: {
    profile: Profile;
    open: boolean;
    onClose: () => void;
    onSaved: (profile: Profile) => void;
}) {
    const [serverError, setServerError] = useState<string | null>(null);
    const { register, handleSubmit, watch, setValue, setError, formState: { errors, isSubmitting } } = useForm<Values>({
        resolver: zodResolver(schema),
        values: {
            headline: profile.headline ?? "",
            company: profile.company ?? "",
            location: profile.location ?? "",
            bio: profile.bio ?? "",
            banner_tone: profile.banner_tone ?? "blue",
            open_to_opportunities: profile.open_to_opportunities ?? false,
        },
    });
    const bio = watch("bio") ?? "";
    const tone = watch("banner_tone");

    const onSubmit = async (values: Values) => {
        setServerError(null);
        try {
            onSaved(await updateMyProfile(values));
            onClose();
        } catch (error) {
            setServerError(applyServerErrors(getFieldErrors(error), FIELDS, setError, getErrorMessage(error)));
        }
    };

    return (
        <Drawer open={open} onClose={onClose} icon={UserRound} title="Modifier le profil" description="Ces informations sont publiques." size="lg">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                {serverError && <ErrorBanner>{serverError}</ErrorBanner>}
                <Input id="headline" label="Titre" placeholder="Ex. Développeuse backend Python · API & data"
                    error={errors.headline?.message} {...register("headline")} />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input id="company" label="Entreprise actuelle" placeholder="Ex. Freelance, Acme…"
                        error={errors.company?.message} {...register("company")} />
                    <Input id="location" label="Localisation" placeholder="Ex. Kinshasa, RDC"
                        error={errors.location?.message} {...register("location")} />
                </div>
                <Textarea id="bio" label="Présentation" rows={6}
                    placeholder="Ce que vous construisez, ce qui vous motive, ce que vous cherchez…"
                    error={errors.bio?.message} hint={`${bio.length} / 2 000`} {...register("bio")} />

                <fieldset>
                    <legend className="text-sm font-medium text-slate-800">Couleur de la bannière</legend>
                    <div className="mt-2 flex gap-2">
                        {(Object.keys(BANNER_TONES) as BannerTone[]).map((key) => (
                            <button key={key} type="button" aria-label={BANNER_TONES[key].label} aria-pressed={tone === key}
                                onClick={() => setValue("banner_tone", key, { shouldDirty: true })}
                                className={`size-8 rounded-full bg-gradient-to-br ${BANNER_TONES[key].banner} ring-offset-2 transition ${tone === key ? "ring-2 ring-blue-600" : "hover:scale-105"}`} />
                        ))}
                    </div>
                </fieldset>

                <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
                    <Checkbox checked={Boolean(watch("open_to_opportunities"))} onCheckedChange={(checked) => setValue("open_to_opportunities", checked, { shouldDirty: true })}
                        className="data-checked:border-emerald-600 data-checked:bg-emerald-600" />
                    <span>
                        <span className="block text-sm font-medium text-slate-800">Ouvert aux opportunités</span>
                        <span className="block text-xs text-slate-500">Affiche un badge « Disponible » sur votre profil (missions, emploi, collaborations).</span>
                    </span>
                </label>

                <FormActions pending={isSubmitting} onCancel={onClose} />
            </form>
        </Drawer>
    );
}
